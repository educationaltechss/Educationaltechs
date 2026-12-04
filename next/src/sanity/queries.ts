// ✅ Homepage posts
export const allPostsQuery = `
*[_type == "post"] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  "excerpt": coalesce(excerpt, body[0].children[0].text),
  mainImage{asset->{url}},
  publishedAt,
  author->{ name, image },
  categories[]->{ title, "slug": slug.current }
}
`;

// ✅ Slugs for static generation (posts)
export const allPostsSlugsQuery = `
*[_type == "post"]{
  "slug": slug.current
}
`;

// ✅ Slugs for static generation (categories)
export const allCategoriesSlugsQuery = `
*[_type == "category"]{
  "slug": slug.current
}
`;

// ✅ Single post query (with image asset URL)
export const singlePostQuery = `
*[_type == "post" && slug.current == $slug][0]{
  _id,
  title,
  "slug": slug.current,
  excerpt,
  mainImage{asset->{url}},
  publishedAt,
  body,
  categories[]->{ title, "slug": slug.current },
  author->{ name, image },
  "prevPost": *[_type == "post" && publishedAt < ^.publishedAt] 
    | order(publishedAt desc)[0]{ title, "slug": slug.current },
  "nextPost": *[_type == "post" && publishedAt > ^.publishedAt] 
    | order(publishedAt asc)[0]{ title, "slug": slug.current },
  "comments": *[_type == "comment" && post._ref == ^._id && approved == true] 
    | order(_createdAt asc){ _id, name, comment, parent->{ _id } }
}
`;

// ✅ Related posts (with image asset URL)
export const relatedPostsQuery = `
*[_type == "post" && slug.current != $slug][0..5]{
  _id,
  title,
  "slug": slug.current,
  "excerpt": coalesce(excerpt, body[0].children[0].text),
  mainImage{asset->{url}},
  categories[]->{ title, "slug": slug.current }
}
`;

// ✅ Search posts (thumbnail from mainImage)
export const searchPostsQuery = `
*[_type == "post" && (title match $query + "*" || excerpt match $query + "*")]{
  _id,
  title,
  excerpt,
  "slug": slug.current,
  "thumbnail": mainImage.asset->url,
  categories[]->{ title, "slug": slug.current }
}
`;

// ✅ Posts by category (with image asset URL)
export const categoryPostsQuery = `
*[_type == "post" && $slug in categories[]->slug.current] | order(publishedAt desc) {
  _id,
  title,
  "slug": slug.current,
  "excerpt": coalesce(excerpt, body[0].children[0].text),
  mainImage{asset->{url}},
  publishedAt,
  author->{ name, image },
  categories[]->{ title, "slug": slug.current }
}
`;
