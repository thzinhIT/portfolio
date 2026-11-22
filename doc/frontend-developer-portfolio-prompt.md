# TASK: Build a Professional & Minimalist Frontend Developer Portfolio

Act as a Senior UI/UX Designer and Senior Frontend Engineer.

Your task is to design and implement a complete, production-quality
personal portfolio website for a Frontend Developer.

The design direction must closely follow a **Professional & Minimalist**
aesthetic, inspired by modern developer portfolios and the provided
visual reference.

Do not create a generic template. Pay attention to visual hierarchy,
spacing, typography, alignment, component consistency, and responsive
behavior.

------------------------------------------------------------------------

## 1. First: Analyze the Existing Project

Before writing code:

-   Inspect the existing project structure.
-   Identify the framework, dependencies, UI libraries, styling
    conventions, and current architecture.
-   Inspect existing reusable components and design tokens.
-   Follow the existing coding conventions.
-   Reuse installed dependencies whenever possible.
-   Do not unnecessarily install new packages.
-   Do not replace or reconfigure the existing project setup.

If the project is already using Next.js, TypeScript, and Tailwind CSS,
continue using the existing setup.

After inspection, briefly outline your implementation plan and proceed
with implementation.

Do not stop after producing a plan.

## 2. Design Direction

Create a modern, elegant, professional developer portfolio.

**Design keywords:**

-   Professional
-   Minimalist
-   Clean
-   Modern
-   Elegant
-   Responsive
-   Developer-focused

**Visual style:**

-   White / Off-white background in Light Mode.
-   Deep navy / Dark charcoal background in Dark Mode.
-   Blue accent color for primary actions and highlights.
-   Subtle borders and soft shadows.
-   Rounded corners, but avoid excessive rounding.
-   Generous whitespace.
-   Clear typography hierarchy.
-   Consistent spacing throughout the website.

Avoid:

-   Excessive gradients.
-   Too many colorful elements.
-   Excessive animations.
-   Overly decorative illustrations.
-   Generic AI-generated dashboard aesthetics.
-   Unnecessary glassmorphism.

The final interface should feel like a professionally designed personal
website, not an admin dashboard.

## 3. Website Structure

Build a complete One-page Portfolio with the following sections:

### A. Header / Navigation

Create a clean sticky navigation bar.

Requirements:

-   Personal logo / brand: VINH.DEV
-   Navigation links:
    -   About
    -   Experience
    -   Projects
    -   Skills
    -   Education
    -   Contact
-   Light / Dark mode toggle.
-   Download CV button.
-   Smooth scrolling to sections.
-   Responsive mobile navigation with an accessible menu.

Keep the header compact and elegant.

### B. Hero Section

This is the most visually important section.

Desktop layout:

-   Left side: Introduction and CTA.
-   Right side: Personal avatar / portrait.

Content:

Small status badge:\
"Available for opportunities"

Main heading:\
"Hi, I'm Vinh."

Role:\
"Frontend Developer"

Description:\
"I build modern, responsive and user-friendly web applications with
React, Next.js and TypeScript."

Technology badges:

-   React
-   Next.js
-   TypeScript
-   Tailwind CSS

CTA buttons:

-   View My Projects
-   Contact Me

Design requirements:

-   Large, bold typography.
-   Highlight "Frontend" using the primary blue accent.
-   Circular or softly rounded avatar container.
-   Subtle decorative background shapes.
-   Balanced whitespace.
-   Visually attractive but not overcrowded.

Use a placeholder portrait if no real personal photo is available. Make
it easy to replace later.

### C. About Me

Section title:\
"About Me"

Create a two-column layout.

Left:

-   Short personal introduction.
-   Frontend development interests.
-   Focus on clean code, reusable components, performance, and user
    experience.

Right:\
Create three compact statistic cards.

Use editable placeholder data rather than inventing achievements:

-   Years of Experience
-   Projects Completed
-   Technologies Used

Do not display fake client satisfaction percentages or unsupported
business metrics.

### D. Work Experience

Section title:\
"Experience"

Use a clean vertical timeline.

Create editable experience entries containing:

-   Job title
-   Company name
-   Employment period
-   Description
-   Key responsibilities
-   Technologies used

Use realistic placeholder content where information is missing.

The layout should be professional and easy to scan.

### E. Featured Projects

Section title:\
"Featured Projects"

Display 3 project cards in a responsive grid.

Suggested projects:

1.  Healthcare Platform
2.  E-commerce Platform
3.  Web Application / Dashboard

Each project card should include:

-   Project screenshot / preview image.
-   Project name.
-   Short description.
-   Technology badges.
-   Live Demo link.
-   GitHub link.

Design requirements:

-   Consistent card dimensions.
-   Large screenshot previews.
-   Subtle hover effects.
-   Clean typography.
-   Well-organized metadata.

Add a detailed project presentation area or individual project detail
pages if the existing architecture supports it.

Each detailed project should support:

-   Project Overview
-   My Responsibilities
-   Key Features
-   Technical Challenges
-   Solutions
-   Tech Stack
-   Screenshots

Do not fabricate project results or claim ownership of work that has not
been provided.

### F. Technical Skills

Section title:\
"Technical Skills"

Organize skills into categories:

Frontend:

-   React
-   Next.js
-   Angular

Languages:

-   JavaScript
-   TypeScript
-   HTML
-   CSS

Styling:

-   Tailwind CSS
-   CSS Modules

State Management:

-   Zustand
-   TanStack Query

Tools:

-   Git
-   GitHub
-   Figma

Use clean technology icon cards or a well-organized grid.

Avoid fake skill percentage bars.

### G. Education

Section title:\
"Education"

Display:

-   University name
-   Major
-   Study period
-   Relevant information

Keep this section compact and professional.

### H. Contact

Create an elegant contact section.

Main heading:\
"Let's work together."

Description:\
"Have a project or opportunity? Feel free to get in touch."

Include:

-   Email
-   GitHub
-   LinkedIn
-   Send Message CTA

Use a dark navy contact panel in Light Mode and an appropriately
contrasted panel in Dark Mode.

### I. Footer

Include:

-   Personal brand.
-   Copyright year (dynamic).
-   Social links.
-   Back to top.

## 4. Light / Dark Mode

Implement a complete theme switcher.

Requirements:

-   Light Mode as the default theme.
-   Dark Mode with carefully selected colors.
-   Persist theme preference when supported by the existing project
    architecture.
-   Avoid flash of incorrect theme during initial page load.
-   Ensure every section, card, border, text, and interactive element
    works correctly in both modes.
-   Maintain sufficient contrast and accessibility.

Do not simply invert colors. Design the dark theme intentionally.

## 5. Responsive Design

The website must work well on:

-   Desktop: 1440px and above.
-   Laptop: 1024px - 1439px.
-   Tablet: 768px - 1023px.
-   Mobile: 375px - 767px.

Responsive requirements:

-   Desktop: balanced multi-column layouts.
-   Tablet: adjust grid columns and spacing.
-   Mobile: single-column layout.
-   Hero image should resize naturally.
-   Navigation should become a mobile menu.
-   Project cards should stack vertically.
-   Typography should scale appropriately.
-   No horizontal overflow.
-   Buttons should be comfortable to tap.

Do not simply shrink the desktop layout.

## 6. Animations & Interactions

Use subtle animations only where they improve UX.

Examples:

-   Smooth scrolling.
-   Subtle section entrance animations.
-   Card hover transitions.
-   Button hover states.
-   Theme switching transitions.
-   Mobile menu transitions.

If Framer Motion or Motion is already installed, reuse it.

Otherwise, prefer lightweight CSS transitions rather than adding
unnecessary dependencies.

Respect prefers-reduced-motion.

## 7. Technical Requirements

-   Follow the existing project architecture.
-   Use TypeScript with clear and accurate types.
-   Create reusable components.
-   Separate data from presentation.
-   Use semantic HTML.
-   Follow accessibility best practices.
-   Optimize images and loading behavior.
-   Avoid unnecessary client components.
-   Avoid duplicated code.
-   Avoid `any` unless absolutely necessary.
-   Use consistent naming conventions.
-   Ensure navigation and buttons have real working actions.
-   Ensure the build passes without errors.

Suggested component structure (adapt to the existing project):

``` text
components/
  layout/
    Header
    Footer
    MobileNavigation
  sections/
    HeroSection
    AboutSection
    ExperienceSection
    ProjectsSection
    SkillsSection
    EducationSection
    ContactSection
  ui/
    ThemeToggle
    SectionHeading
    ProjectCard
    SkillBadge
    ExperienceTimeline
```

Keep portfolio content in separate data files where appropriate.

## 8. Final Quality Requirements

Before finishing:

1.  Review the entire implementation.
2.  Check desktop and mobile layouts.
3.  Verify Light and Dark Mode.
4.  Verify all navigation links.
5.  Verify all CTA buttons.
6.  Check accessibility and semantic HTML.
7.  Check for horizontal overflow.
8.  Run the project's lint and build commands if available.
9.  Fix any errors introduced by your changes.

Do not leave unfinished sections or non-functional buttons.

Do not invent personal information. Use clearly identifiable editable
placeholders for missing information.

## 9. Expected Result

Deliver a complete, polished, responsive One-page Portfolio.

The visual result should resemble a premium professional Frontend
Developer portfolio:

-   Minimalist white interface.
-   Deep navy typography.
-   Blue accent color.
-   Personal portrait in Hero.
-   Clean experience timeline.
-   High-quality project showcase.
-   Organized technology skills.
-   Elegant contact section.
-   Fully functional Light / Dark Mode.

Prioritize visual quality and professional presentation over unnecessary
complexity.

Start by inspecting the existing project, then implement the complete
website.
