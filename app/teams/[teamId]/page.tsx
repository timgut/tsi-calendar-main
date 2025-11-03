import {TeamClient } from "./TeamClient";
import { Metadata } from "next";
import { adminDb } from "@/utils/firebase-admin";
import { Team } from "@/utils/types";
import { ErrorPage } from "@/app/components/ui/ErrorPage";

interface Props {
  params: Promise<{ teamId: string }>
}

export async function generateMetadata(
  { params }: Props,
): Promise<Metadata> {

    const {teamId} = await params;

  try {
    const teamDoc = await adminDb.collection("teams").doc(teamId).get();
    const team = teamDoc.data() as Team;

    if (!team) {
      return {
        title: "Team Not Found",
        description: "The requested team could not be found"
      };
    }

    const isProduction = process.env.NODE_ENV === "production";

    return {
      title: `${team.name} Sports Calendar & Events`,
      description: `Find upcoming sports games, concerts, and events in ${team.name}. View schedules for all local teams and venues.`,
      openGraph: {
        title: `${team.name} Sports Calendar & Events`,
        description: `Find upcoming sports games, concerts, and events in ${team.name}`,
        url: `${isProduction ? process.env.NEXT_PUBLIC_PROD_BASE_URL : process.env.NEXT_PUBLIC_DEV_BASE_URL}/teams/${team.id}`,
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

export default async function TeamPage({ params }: Props) {
    const { teamId } = await params;
    
    try {
      const teamDoc = await adminDb.collection("teams").doc(teamId).get();
      const team = teamDoc.data() as Team;
  
      if (!team) {
        return <ErrorPage type="team" searchTerm={teamId} />;
      }
  
      return <TeamClient team={team} />;
    } catch (error) {
      console.error('Error fetching team data:', error);
      return <div>Error loading team</div>;
    }
  }