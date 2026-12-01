import { expect, test } from "@playwright/test";

const user = {
  id: "7",
  name: "E2E Rider",
  username: "e2e_rider",
  picture: null,
};

function makePost(id: string, description: string, likes = 3) {
  return {
    id,
    created_at: "2026-01-30T12:00:00.000Z",
    description,
    user,
    car: null,
    group: null,
    media: [],
    likes_count: likes,
    comments_count: 0,
    liked_by_me: false,
  };
}

function paginated(posts: ReturnType<typeof makePost>[], page: number, total: number) {
  const totalPages = Math.ceil(total / 10);

  return {
    data: posts,
    meta: {
      page,
      limit: 10,
      total,
      total_pages: totalPages,
      has_next_page: page < totalPages,
    },
  };
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(
    (session) => {
      window.localStorage.setItem("speek_session", JSON.stringify(session));
    },
    {
      state: {
        user: { ...user, email: "e2e@example.com", role: "user", permissions: ["create_comment"] },
        token: "e2e-token",
      },
      version: 0,
    },
  );

  await page.route("**/group", (route) => route.fulfill({ json: [] }));
  await page.route("**/notifications", (route) => route.fulfill({ json: [] }));
  await page.route("**/cart/me", (route) => route.fulfill({ json: [] }));
  await page.route("**/users/me", (route) => route.fulfill({ json: user }));
});

test("the community feed loads the next page", async ({ page }) => {
  const firstPagePosts = Array.from({ length: 10 }, (_, index) =>
    makePost(String(41 + index), `Page one post ${index + 1}`),
  );
  const secondPost = makePost("51", "Second E2E page post");

  await page.route("**/post/feed**", (route) => {
    const requestedPage = Number(new URL(route.request().url()).searchParams.get("page"));
    return route.fulfill({
      json:
        requestedPage === 1
          ? paginated(firstPagePosts, 1, 11)
          : paginated([secondPost], 2, 11),
    });
  });

  await page.goto("/feed");
  await expect(page.getByText("Page one post 1", { exact: true })).toBeVisible();
  await expect(page.getByText("Showing 10 of 11", { exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Load more posts" }).click();

  await expect(page.getByText("Second E2E page post", { exact: true })).toBeVisible();
  await expect(page.getByText("Showing 11 of 11", { exact: true })).toBeVisible();
});

test("the full post detail page has a level-one heading", async ({ page }) => {
  const post = makePost("42", "A post detail page");

  await page.route("**/post/42", (route) =>
    route.fulfill({
      json: {
        id: post.id,
        created_at: post.created_at,
        description: post.description,
        user: post.user,
        car: null,
        group: null,
        media: [],
      },
    }),
  );
  await page.route("**/comments/post/42", (route) =>
    route.fulfill({ json: [] }),
  );

  await page.goto("/posts/42");

  await expect(
    page.getByRole("heading", { level: 1, name: "Post detail" }),
  ).toBeVisible();
});

test("the create-post route is not intercepted as a post detail", async ({ page }) => {
  await page.route("**/post/feed**", (route) =>
    route.fulfill({ json: paginated([], 1, 0) }),
  );

  let invalidPostRequests = 0;
  await page.route(
    (url) => url.port === "3000" && url.pathname === "/post/new",
    async (route) => {
      invalidPostRequests += 1;
      await route.fulfill({
        status: 400,
        json: { message: "The id new is not valid" },
      });
    },
  );

  await page.goto("/feed");
  await page.getByRole("button", { name: "Create post" }).click();

  await expect(page).toHaveURL(/\/posts\/new$/);
  await expect(
    page.getByRole("dialog").getByRole("heading", { name: "Create post" }),
  ).toBeVisible();
  expect(invalidPostRequests).toBe(0);
});

test("a user can like and comment on a post from the feed", async ({ page }) => {
  const post = makePost("42", "A post to discuss");

  await page.route("**/post/feed**", (route) =>
    route.fulfill({ json: paginated([post], 1, 1) }),
  );
  await page.route("**/post/42", (route) =>
    route.fulfill({
      json: {
        id: post.id,
        created_at: post.created_at,
        description: post.description,
        user: post.user,
        car: null,
        group: null,
        media: [],
      },
    }),
  );
  await page.route("**/comments/post/42", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("**/likes/toggle", async (route) => {
    expect(route.request().headers().authorization).toBe("Bearer e2e-token");
    expect(route.request().postDataJSON()).toEqual({ post_id: "42" });
    await route.fulfill({ json: { liked: true, count: 4 } });
  });
  await page.route("**/comments", async (route) => {
    expect(route.request().postDataJSON()).toEqual({
      post_id: "42",
      content: "Looks great!",
    });
    await route.fulfill({
      json: {
        id: "comment-1",
        created_at: "2026-01-31T12:00:00.000Z",
        post_id: "42",
        user_id: user.id,
        parent_comment_id: null,
        content: "Looks great!",
        user,
      },
    });
  });

  await page.goto("/feed");
  await page.getByText("A post to discuss", { exact: true }).click();

  const detail = page.getByRole("dialog");
  await expect(detail.getByRole("heading", { name: "Post detail" })).toBeVisible();
  await detail.getByRole("button", { name: "Like post" }).click();
  await expect(detail.getByRole("button", { name: "Unlike post" })).toHaveText("4");

  await detail.getByRole("textbox", { name: "Add a comment" }).fill("Looks great!");
  await detail.getByRole("button", { name: "Send" }).click();
  await expect(detail.getByText("Looks great!", { exact: true })).toBeVisible();

  await detail.getByRole("button", { name: "Close dialog" }).click();
  await expect(page.getByRole("button", { name: "Unlike post" })).toHaveText("4");
});

test("a failed like request restores the previous state", async ({ page }) => {
  const post = makePost("42", "A post with a failing like");

  await page.route("**/post/feed**", (route) =>
    route.fulfill({ json: paginated([post], 1, 1) }),
  );
  await page.route("**/post/42", (route) =>
    route.fulfill({
      json: {
        id: post.id,
        created_at: post.created_at,
        description: post.description,
        user: post.user,
        car: null,
        group: null,
        media: [],
      },
    }),
  );
  await page.route("**/comments/post/42", (route) =>
    route.fulfill({ json: [] }),
  );
  await page.route("**/likes/toggle", (route) =>
    route.fulfill({
      status: 500,
      json: { message: "Like service unavailable." },
    }),
  );

  await page.goto("/feed");
  await page.getByText("A post with a failing like", { exact: true }).click();

  const detail = page.getByRole("dialog");
  const likeButton = detail.getByRole("button", { name: "Like post" });
  await likeButton.click();

  await expect(detail.getByRole("alert")).toHaveText("Like service unavailable.");
  await expect(detail.getByRole("button", { name: "Like post" })).toHaveText("3");
});
