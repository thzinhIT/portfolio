import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ALL_CASE_SLUGS,
  getCaseStudyDetail,
} from "../../data/v3-case-studies";
import { WorkDetailClient } from "./work-detail-client";

export function generateStaticParams() {
  return ALL_CASE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudyDetail(slug);

  if (!study) {
    return {
      title: "Case Study Not Found · Thanh Vinh",
      description: "The requested portfolio case study could not be found.",
    };
  }

  return {
    title: `${study.title} · Case Study · Thanh Vinh`,
    description: study.lede,
  };
}

export default async function WorkDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudyDetail(slug);

  if (!study) {
    notFound();
  }

  return <WorkDetailClient study={study} />;
}
