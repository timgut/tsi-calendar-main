import { MetroClient } from "./MetroClient";
import { Metadata } from "next";
import { adminDb } from "@/utils/firebase-admin";
import { Metro } from "@/utils/types";
import { ErrorPage } from "@/app/components/ui/ErrorPage";

interface Props {
  params: Promise<{ metroId: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { metroId } = await params;

  try {
    const metroDoc = await adminDb.collection("metros").doc(metroId).get();
    const metro = metroDoc.data() as Metro;

    if (!metro) {
      return {
        title: "Metro Not Found",
        description: "The requested metro area could not be found",
      };
    }

    const isProduction = process.env.NODE_ENV === "production";

    return {
      title: `${metro.name} Sports Calendar & Events`,
      description: `Find upcoming sports games, concerts, and events in ${metro.name}. View schedules for all local teams and venues.`,
      openGraph: {
        title: `${metro.name} Sports Calendar & Events`,
        description: `Find upcoming sports games, concerts, and events in ${metro.name}`,
        url: `${
          isProduction
            ? process.env.NEXT_PUBLIC_PROD_BASE_URL
            : process.env.NEXT_PUBLIC_DEV_BASE_URL
        }/metros/${metroId}`,
      },
    };
  } catch (error) {
    console.error("Error fetching metro data:", error);
    return {
      title: "Error Loading Metro",
      description: "There was an error loading the metro area information",
    };
  }
}

export default async function MetroPage({ params }: Props) {
  const { metroId } = await params;

  try {
    const metroDoc = await adminDb.collection("metros").doc(metroId).get();
    const metro = metroDoc.data() as Metro;

    if (!metro) {
      return <ErrorPage type="metro" searchTerm={metroId} />;
    }

    // Fetch extended metro names
    const extendedMetroNames = metro.extendedMetroIds
      ? await Promise.all(
          metro.extendedMetroIds.map(async (id) => {
            const doc = await adminDb.collection("metros").doc(id).get();
            return doc.data()?.name || "";
          })
        )
      : [];

    return (
      <MetroClient
        initialMetro={{
          id: metroId,
          name: metro.name,
          state: metro.state || "",
          city: metro.city || "",
          extendedMetroIds: metro.extendedMetroIds || [],
          extendedMetroNames: extendedMetroNames || [],
        }}
      />
    );
  } catch (error) {
    console.error("Error fetching metro data:", error);
    return <div>Error loading metro</div>;
  }
}
