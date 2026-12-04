import { defineField, defineType } from "sanity";

export default defineType({
  name: "comment",
  title: "Comment",
  type: "document",
  fields: [
    defineField({
      name: "name",
      title: "Name",
      type: "string",
      validation: (rule) => rule.required().max(80),
    }),
    defineField({
      name: "email",
      title: "Email",
      type: "string",
      description: "Stored privately for moderation; never exposed publicly.",
    }),
    defineField({
      name: "comment",
      title: "Comment",
      type: "text",
      rows: 4,
      validation: (rule) => rule.required().max(2000),
    }),
    defineField({
      name: "post",
      title: "Post",
      type: "reference",
      to: [{ type: "post" }],
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "parent",
      title: "Parent Comment",
      type: "reference",
      to: [{ type: "comment" }],
      description: "If this is a reply, link to the parent comment.",
    }),
    defineField({
      name: "approved",
      title: "Approved",
      type: "boolean",
      initialValue: false,
      description: "Comments won't show on the site until approved.",
    }),
    defineField({
      name: "isAdminReply",
      title: "Author / Admin Reply",
      type: "boolean",
      initialValue: false,
      description: "Highlight this comment with an Author badge.",
    }),
    defineField({
      name: "createdAt",
      title: "Created At",
      type: "datetime",
      initialValue: () => new Date().toISOString(),
    }),
  ],
  preview: {
    select: {
      name: "name",
      comment: "comment",
      postTitle: "post.title",
      approved: "approved",
    },
    prepare({ name, comment, postTitle, approved }) {
      const status = approved ? "✅" : "⏳";
      const snippet = comment
        ? comment.length > 60
          ? `${comment.slice(0, 60)}…`
          : comment
        : "";
      return {
        title: `${status} ${name || "Anonymous"} — ${snippet}`,
        subtitle: postTitle ? `On: ${postTitle}` : "No post linked",
      };
    },
  },
});