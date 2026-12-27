import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DepartmentPage } from "@/src/app/segments/SitePageSegments/DepartmentPage";
import { getDirectory } from "@/src/lib/site";

type Props = PageProps<"/departments/[code]">;
const find = async ({ params }: Props) => {
  const { code } = await params;
  return (await getDirectory()).departments.find((d) => d.code.toLowerCase() === code.toLowerCase());
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const department = await find(props);
  return { title: department?.name, description: department?.description };
}

export default async function Page(props: Props) {
  const department = await find(props);
  if (!department) notFound();
  return <DepartmentPage department={department} />;
}
