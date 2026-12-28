import {
  person,
  socials,
  resume,
  education,
  projects,
  blogPosts,
  seo,
  type Project,
} from "@/data/siteConfig";

export const dynamic = "force-static";

function formatProject(project: Project): string {
  const heading = project.badge
    ? `- **${project.title} (${project.badge})**`
    : `- **${project.title}**`;

  const lines = [
    heading,
    `  - ${project.description}`,
    `  - Stack: ${project.tags.join(", ")}`,
  ];

  if (project.link) {
    lines.push(`  - Live Demo: ${project.link}`);
  }
  if (project.repo) {
    lines.push(`  - Source Code: ${project.repo}`);
  } else if (project.isPrivateRepo) {
    lines.push(`  - Source Code: Private repository`);
  }

  return lines.join("\n");
}

function buildLlmsTxt(): string {
  const educationLines = education
    .map((edu) => {
      const degree =
        edu.degree.length === 2 && !edu.degree[1].startsWith("(")
          ? `${edu.degree[0]} in ${edu.degree[1]}`
          : edu.degree.join(" ");
      const meta =
        edu.status === "current"
          ? `Current, ${edu.grade}`
          : `${edu.period}, ${edu.grade}`;
      return `- **${degree}** — ${edu.institution} (${meta})`;
    })
    .join("\n");

  const projectBlocks = projects.map(formatProject).join("\n\n");

  const writingLines = blogPosts
    .map(
      (post) =>
        `- [${post.title}](${seo.url}/blog/${post.slug}) (${post.date}) — ${post.description}`
    )
    .join("\n");

  return `# ${person.name}

> ${person.role} based in ${person.location}. B.Tech student in Artificial Intelligence & Machine Learning at NMAM Institute of Technology (NMAMIT), Nitte.

- Portfolio: ${seo.url}
- Resume: ${seo.url}${resume.url}
- Email: ${person.email}
- GitHub: ${socials.github}
- LinkedIn: ${socials.linkedin}
- Instagram: ${socials.instagram}

## Education

${educationLines}

## Experience

- **Experimind Labs Pvt Ltd** — Engineering & full-stack web development experience.
- **Wiki Club NMAMIT** — Built and deployed live interactive event platforms handling 100–150+ concurrent players with real-time scoring and leaderboards.

## Tech Stack

- **Frontend**: Next.js, React, TypeScript, Tailwind CSS, Framer Motion
- **Backend & Data**: Node.js, REST APIs, MongoDB, PostgreSQL, Prisma, Java
- **Cloud & Integrations**: Vercel, Cloudinary, Razorpay, Docker, Gemini API

## Featured Patent & Projects

${projectBlocks}

## Writing

${writingLines}
`;
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
