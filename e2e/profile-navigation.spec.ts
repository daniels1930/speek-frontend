import { expect, test, type Page } from "@playwright/test";

const me = {
  id: "7",
  name: "Signed-in Rider",
  username: "signed_in",
  picture: null,
};

const follower = {
  id: "8",
  name: "Follower Rider",
  username: "follower_rider",
  picture: null,
};

const commenter = {
  id: "9",
  name: "Commenter Rider",
  username: "commenter_rider",
  picture: null,
};

const replier = {
  id: "10",
  name: "Reply Rider",
  username: "reply_rider",
  picture: null,
};

function apiPath(path: string) {
  return (url: URL) =>
    url.port === "3000" && url.pathname === path;
}

function profileFor(user: typeof follower) {
  return {
    ...user,
    bio: null,
    created_at: "2026-01-01T00:00:00.000Z",
    vehicles: [],
    builds: [],
    posts: [],
    groups: [],
    followers_count: 0,
    following_count: 0,
  };
}

async function mockProfileRoutes(
  page: Page,
  users: Array<typeof follower> = [follower],
) {
  for (const user of users) {
    await page.route(apiPath(`/users/${user.id}`), (route) =>
      route.fulfill({ json: profileFor(user) }),
    );
  }
  await page.route(apiPath("/followers"), (route) =>
    route.fulfill({ json: [] }),
  );
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(
    (session) => {
      window.localStorage.setItem("speek_session", JSON.stringify(session));
    },
    {
      state: {
        user: { ...me, email: "e2e@example.com", role: "user", permissions: [] },
        token: "e2e-token",
      },
      version: 0,
    },
  );

  await page.route("**/group", (route) => route.fulfill({ json: [] }));
  await page.route(apiPath("/notifications"), (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("**/cart/me", (route) => route.fulfill({ json: [] }));
  await page.route(apiPath("/users/me"), (route) =>
    route.fulfill({ json: me }),
  );
});

test("a new-follower notification opens the follower's profile", async ({
  page,
}) => {
  const notification = {
    id: "notification-1",
    created_at: "2026-11-30T12:00:00.000Z",
    user_id: me.id,
    type: "new_follower",
    reference_type: "user",
    reference_id: "50",
    message: "follower_rider started following you",
    is_read: false,
  };
  const requestOrder: string[] = [];

  await page.route(apiPath("/notifications"), (route) =>
    route.fulfill({ json: [notification] }),
  );
  await page.route(apiPath("/notifications/notification-1"), (route) => {
    requestOrder.push("mark-read");
    return route.fulfill({ json: { ...notification, is_read: true } });
  });
  await page.route(apiPath("/followers/50"), (route) => {
    requestOrder.push("resolve-follower");
    return route.fulfill({
      json: {
        id: "50",
        follower_user_id: follower.id,
        followed_user_id: me.id,
        follower_user: follower,
        followed_user: me,
      },
    });
  });
  await mockProfileRoutes(page);

  await page.goto("/notifications");
  await page
    .getByRole("button", { name: /follower_rider started following you/i })
    .click();

  await expect(page).toHaveURL(/\/users\/8$/);
  expect(requestOrder).toEqual(["mark-read", "resolve-follower"]);
});

test("a failed follower lookup stays on notifications and shows an error", async ({
  page,
}) => {
  await page.route(apiPath("/notifications"), (route) =>
    route.fulfill({
      json: [
        {
          id: "notification-2",
          created_at: "2026-11-30T12:00:00.000Z",
          user_id: me.id,
          type: "new_follower",
          reference_type: "user",
          reference_id: "50",
          message: "follower_rider started following you",
          is_read: true,
        },
      ],
    }),
  );
  await page.route(apiPath("/followers/50"), (route) =>
    route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ message: "Follow relation not found" }),
    }),
  );

  await page.goto("/notifications");
  await page
    .getByRole("button", { name: /follower_rider started following you/i })
    .click();

  await expect(page.getByRole("status")).toContainText(
    "Follow relation not found",
  );
  await expect(page).toHaveURL(/\/notifications$/);
});

test("a follower notification without a reference does not navigate", async ({
  page,
}) => {
  let markedAsRead = false;
  await page.route(apiPath("/notifications"), (route) =>
    route.fulfill({
      json: [
        {
          id: "notification-3",
          created_at: "2026-11-30T12:00:00.000Z",
          user_id: me.id,
          type: "new_follower",
          reference_type: "user",
          reference_id: null,
          message: "A rider started following you",
          is_read: false,
        },
      ],
    }),
  );
  await page.route(apiPath("/notifications/notification-3"), (route) => {
    markedAsRead = true;
    return route.fulfill({
      json: {
        id: "notification-3",
        is_read: true,
      },
    });
  });

  await page.goto("/notifications");
  await page
    .getByRole("button", { name: /A rider started following you/i })
    .click();

  await expect.poll(() => markedAsRead).toBe(true);
  await expect(page).toHaveURL(/\/notifications$/);
});

test("a feed author's name opens that author's profile", async ({ page }) => {
  await page.route(apiPath("/post/feed"), (route) =>
    route.fulfill({
      json: {
        data: [
          {
            id: "post-1",
            created_at: "2026-11-30T12:00:00.000Z",
            description: "A profile-link test post",
            user: follower,
            car: null,
            group: null,
            media: [],
            likes_count: 0,
            comments_count: 0,
            liked_by_me: false,
          },
        ],
        meta: {
          page: 1,
          limit: 10,
          total: 1,
          total_pages: 1,
          has_next_page: false,
        },
      },
    }),
  );
  await mockProfileRoutes(page);

  await page.goto("/feed");
  await page.getByRole("link", { name: /Follower Rider/ }).click();

  await expect(page).toHaveURL(/\/users\/8$/);
});

test("a search result opens the matching user's profile", async ({ page }) => {
  await page.route(apiPath("/car/search"), (route) =>
    route.fulfill({
      json: {
        vehicles: [],
        users: [follower],
        brands: [],
      },
    }),
  );
  await mockProfileRoutes(page);

  await page.goto("/search?q=follower_rider&category=users");
  await page.getByRole("link", { name: /Follower Rider/ }).click();

  await expect(page).toHaveURL(/\/users\/8$/);
});

test("post comment and reply names link to their respective profiles", async ({
  page,
}) => {
  await page.route(apiPath("/post/42"), (route) =>
    route.fulfill({
      json: {
        id: "42",
        created_at: "2026-11-30T12:00:00.000Z",
        description: "A post with replies",
        user: me,
        car: null,
        group: null,
        media: [],
      },
    }),
  );
  await page.route(apiPath("/comments/post/42"), (route) =>
    route.fulfill({
      json: [
        {
          id: "comment-1",
          created_at: "2026-11-30T12:05:00.000Z",
          post_id: "42",
          user_id: commenter.id,
          parent_comment_id: null,
          content: "A comment from another rider",
          user: commenter,
          replies: [
            {
              id: "reply-1",
              created_at: "2026-11-30T12:10:00.000Z",
              post_id: "42",
              user_id: replier.id,
              parent_comment_id: "comment-1",
              content: "A reply from another rider",
              user: replier,
              replies: [],
            },
          ],
        },
      ],
    }),
  );
  await mockProfileRoutes(page, [commenter, replier]);

  await page.goto("/posts/42");
  const commentLink = page.getByRole("link", { name: "Commenter Rider" });
  const replyLink = page.getByRole("link", { name: "Reply Rider" });

  await expect(commentLink).toHaveAttribute("href", "/users/9");
  await expect(replyLink).toHaveAttribute("href", "/users/10");
  await commentLink.click();

  await expect(page).toHaveURL(/\/users\/9$/);
});
