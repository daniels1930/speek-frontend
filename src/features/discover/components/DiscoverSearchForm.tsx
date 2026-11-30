"use client";

import { useState, type FormEvent } from "react";
import { Search } from "lucide-react";

type DiscoverSearchFormProps = {
  initialQuery?: string;
  onSearch: (query: string) => void;
};

export default function DiscoverSearchForm({
  initialQuery = "",
  onSearch,
}: DiscoverSearchFormProps) {
  const [query, setQuery] = useState(initialQuery);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedQuery = query.trim();
    if (trimmedQuery) onSearch(trimmedQuery);
  }

  return (
    <form
      onSubmit={handleSubmit}
      role="search"
      className="flex w-full max-w-2xl items-center gap-2 rounded-xl border border-base-300 bg-base-200 p-2"
    >
      <Search className="ml-2 size-5 shrink-0 text-base-content/60" aria-hidden="true" />
      <input
        type="search"
        required
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search builds, vehicles, people, and brands"
        aria-label="Search builds, vehicles, people, and brands"
        className="h-11 min-w-0 flex-1 bg-transparent px-2 text-sm text-base-content placeholder:text-base-content/50 focus:outline-none"
      />
      <button type="submit" className="btn btn-primary h-11 min-h-11 rounded-lg px-5">
        Search
      </button>
    </form>
  );
}
