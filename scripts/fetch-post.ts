import "dotenv/config";

const WP_GRAPHQL_URL = process.env.WP_GRAPHQL_URL || "https://sklep.letsfight.pl/graphql";

const GET_POST_QUERY = `
  query GetPostBySlug($slug: ID!) {
    post(id: $slug, idType: SLUG) {
      id
      title
      slug
      content
      excerpt
      date
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
      categories {
        nodes {
          name
        }
      }
    }
  }
`;

const GET_PAGE_QUERY = `
  query GetPageBySlug($slug: ID!) {
    page(id: $slug, idType: URI) {
      id
      title
      slug
      content
      featuredImage {
        node {
          sourceUrl
          altText
        }
      }
    }
  }
`;

export interface WPContent {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  type: "post" | "page";
}

export async function fetchPost(slug: string): Promise<WPContent> {
  const res = await fetch(WP_GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: GET_POST_QUERY, variables: { slug } }),
  });

  const json = (await res.json()) as any;

  if (json.data?.post) {
    const post = json.data.post;
    return {
      title: post.title,
      slug: post.slug,
      content: stripHtml(post.content || ""),
      excerpt: stripHtml(post.excerpt || ""),
      type: "post",
    };
  }

  throw new Error(`Post not found: ${slug}`);
}

export async function fetchPage(uri: string): Promise<WPContent> {
  const res = await fetch(WP_GRAPHQL_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query: GET_PAGE_QUERY, variables: { slug: uri } }),
  });

  const json = (await res.json()) as any;

  if (json.data?.page) {
    const page = json.data.page;
    return {
      title: page.title,
      slug: page.slug,
      content: stripHtml(page.content || ""),
      type: "page",
    };
  }

  throw new Error(`Page not found: ${uri}`);
}

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

// CLI: tsx scripts/fetch-post.ts <slug>
if (process.argv[1]?.includes("fetch-post") && process.argv[2]) {
  const slug = process.argv[2];
  console.log(`Fetching: ${slug}`);
  fetchPost(slug)
    .then((post) => {
      console.log("\n=== TYTUŁ ===");
      console.log(post.title);
      console.log("\n=== EXCERPT ===");
      console.log(post.excerpt);
      console.log("\n=== TREŚĆ (pierwsze 2000 znaków) ===");
      console.log(post.content.slice(0, 2000));
    })
    .catch(console.error);
}
