"use client";

import React, { useContext } from "react";
import AllSongs from "@/components/AllSongs";
import FrontendLayout from "../layouts/FrontedLayout";
import { PlayerContext } from "../layouts/FrontedLayout";

function HomeContent() {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("PlayerContext must be used within a PlayerProvider");
  }

  const { searchTerm } = context;

  return (
    <div className="min-h-screen bg-background my-15 lg:ml-80 lg:mx-4 p-4 font-semibold">
      <h2 className="text-2xl text-white mb-3">
        {searchTerm ? `Searching: ${searchTerm}` : "New Songs"}
      </h2>
      
      {searchTerm && (
        <p className="text-secondary-text text-sm mb-4">
          Looking for songs with &quot;{searchTerm}&quot; in title or artist name
        </p>
      )}

      <AllSongs />
    </div>
  );
}

export default function Home() {
  return (
    <FrontendLayout>
      <HomeContent />
    </FrontendLayout>
  );
}