"use client";

import Image from "next/image";
import React, { useContext, useEffect, useState } from "react";
import { PlayerContext } from "@/layouts/FrontedLayout";
import { db } from "../../firebase/config";
import { collection, query, where, getDocs, addDoc, serverTimestamp } from "firebase/firestore";


// Type for Song
export interface Song {
  id: string;
  title: string;
  artist: string;
  cover_image_url: string;
  audio_url: string;
  user_id: string;
  created_at: string; // always present
}

type UserSongsProps = {
  userId: string | undefined;
};

export default function UserSongs({ userId }: UserSongsProps) {
  const context = useContext(PlayerContext);

  if (!context) {
    throw new Error("PlayerContext must be used within a PlayerProvider");
  }

  const { setIsMusicPlaying, setQueue, setCurrentIndex } = context;

  const [songs, setSongs] = useState<Song[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch user songs from Firestore
  const fetchUserSongs = async () => {
    if (!userId) return;
    setLoading(true);
    try {
      const q = query(collection(db, "songs"), where("user_id", "==", userId));
      const querySnapshot = await getDocs(q);
      const fetchedSongs: Song[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        fetchedSongs.push({
          id: doc.id,
          title: data.title,
          artist: data.artist,
          cover_image_url: data.cover_image_url,
          audio_url: data.audio_url,
          user_id: data.user_id,
          created_at: data.created_at || new Date().toISOString(),
        });
      });
      setSongs(fetchedSongs);
    } catch (err: any) {
      console.error("FetchUserSongsError:", err);
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserSongs();
  }, [userId]);

  // Play selected song
  const startPlayingSong = (songs: Song[], index: number) => {
    setQueue(songs);
    setIsMusicPlaying(true);
    setCurrentIndex(index);
  };

  if (loading)
    return (
      <div>
        {[...Array(10)].map((_, index) => (
          <div className="flex gap-2 animate-pulse mb-4" key={index}>
            <div className="w-10 h-10 rounded-md bg-hover"></div>
            <div className="h-5 w-[80%] bg-hover rounded-md"></div>
          </div>
        ))}
      </div>
    );

  if (error)
    return (
      <h1 className="text-center text-white text-2xl">{error}</h1>
    );

  if (songs.length === 0)
    return (
      <h1 className="text-center text-white text-sm">
        You have no songs in your library
      </h1>
    );

  return (
    <div>
      {songs.map((song, index) => (
        <div
          onClick={() => startPlayingSong(songs, index)}
          key={song.id}
          className="group relative flex items-center gap-2 cursor-pointer mb-4 p-2 rounded-lg hover:bg-hover"
        >
          <DeleteButton
            songId={song.id}
            imagePath={song.cover_image_url}
            audioPath={song.audio_url}
            onDelete={fetchUserSongs} // refresh after deletion
          />
          <Image
            src={song.cover_image_url}
            alt="cover-image"
            width={300}
            height={300}
            className="object-cover w-10 h-10 rounded-md"
          />
          <div>
            <p className="text-primary-text font-semibold">{song.title}</p>
            <p className="text-secondary-text text-sm">By {song.artist}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
