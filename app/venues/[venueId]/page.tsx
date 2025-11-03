import { VenueClient } from "./VenueClient";
import { Metadata } from "next";
import { adminDb } from "@/utils/firebase-admin";
import { Venue } from "@/utils/types";
import { ErrorPage } from "@/app/components/ui/ErrorPage";

interface Props {
  params: Promise<{ venueId: string }>
}

export async function generateMetadata(
  { params }: Props,
): Promise<Metadata> {

    const {venueId} = await params; 

  try {
    const venueDoc = await adminDb.collection("venues").doc(venueId).get();
    const venue = venueDoc.data() as Venue;

    if (!venue) {
      return {
        title: "Venue Not Found",
        description: "The requested venue could not be found"
      };
    }

    const isProduction = process.env.NODE_ENV === "production";

    return {
      title: `${venue.name} Sports Calendar & Events`,
      description: `Find upcoming sports games, concerts, and events in ${venue.name}. View schedules for all local teams and venues.`,
      openGraph: {
        title: `${venue.name} Sports Calendar & Events`,
        description: `Find upcoming sports games, concerts, and events in ${venue.name}`,
        url: `${isProduction ? process.env.NEXT_PUBLIC_PROD_BASE_URL : process.env.NEXT_PUBLIC_DEV_BASE_URL}/venues/${venue.id}`,
      }
    };
  } catch (error) {
    console.error('Error fetching metro data:', error);
    return {
      title: "Error Loading Metro",
      description: "There was an error loading the metro area information"
    };
  }
}

export default async function VenuePage({ params }: Props) {
  try {
    const { venueId } = await params;
    const venueDoc = await adminDb.collection("venues").doc(venueId).get();
    const data = venueDoc.data();
    
    if (!venueDoc.exists || !data) {
      return <ErrorPage message="Venue not found" type="venue" searchTerm={venueId} />;
    }

    const venue = {
      id: venueDoc.id,
      name: data.name,
      city: data.city,
      state: data.state,
      country: data.country,
      metroIds: data.metroIds || [],
      stadiumGuideLink: data.stadiumGuideLink || null,
      timezone: data.timezone || "America/New_York"
    } as Venue;

    return <VenueClient venue={venue} venueMetroId={venue.metroIds[0]} />;
  } catch (error) {
    console.error("Error fetching venue:", error);
    return <ErrorPage message="Error loading venue" type="venue" />;
  }
}