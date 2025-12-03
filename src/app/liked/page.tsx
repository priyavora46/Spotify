"use client";

import React, { useState, useEffect } from 'react';
import { Play, Heart, Clock } from 'lucide-react';
import Image from 'next/image';
import { Song } from '@/types/song';
import { auth } from '../../../firebase/config';
import { useRouter } from 'next/navigation';

export default function LikedSongsPage() {
  const router = useRouter();
  const [likedSongs, setLikedSongs] = useState<Song[]>([]);
  const [hoveredRow, setHoveredRow] = useState<string | null>(null);

  // Check auth and load liked songs
  useEffect(() => {
    if (!auth.currentUser) {
      alert("Please login to view liked songs");
      router.push('/');
      return;
    }

    const stored = localStorage.getItem("likedSongs");
    if (stored) {
      try {
        setLikedSongs(JSON.parse(stored));
      } catch (error) {
        console.error("Error parsing liked songs:", error);
      }
    }
  }, [router]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return "1 day ago";
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} weeks ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handlePlaySong = (song: Song) => {
    // This will be handled by your existing music player
    // The MusicPlayer already listens to liked songs from localStorage
    alert(`Playing: ${song.title} by ${song.artist}`);
  };

  const handleUnlike = (songId: string) => {
    const updatedLikes = likedSongs.filter(s => s.id !== songId);
    setLikedSongs(updatedLikes);
    localStorage.setItem("likedSongs", JSON.stringify(updatedLikes));
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60).toString().padStart(2, "0");
    return `${mins}:${secs}`;
  };

  return (
    <div className="min-h-screen bg-black text-white pb-32">
      {/* Header Section */}
      <div className="bg-gradient-to-b from-zinc-800 to-black px-8 pt-20 pb-8">
        <div className="flex items-end gap-6">
          {/* Playlist Cover */}
          <div className="w-52 h-52 bg-gradient-to-br from-purple-600 to-blue-600 rounded shadow-2xl flex items-center justify-center">
            <Heart className="w-24 h-24 text-white fill-white" />
          </div>
          
          {/* Playlist Info */}
          <div className="flex-1 pb-4">
            <p className="text-sm font-semibold uppercase">Playlist</p>
            <h1 className="text-7xl font-black mt-2 mb-6">Liked Songs</h1>
            <div className="flex items-center gap-2 text-sm">
              <span className="font-semibold">{auth.currentUser?.displayName || "User"}</span>
              <span>•</span>
              <span>{likedSongs.length} songs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="px-8 pt-6">
        {/* Songs List */}
        {likedSongs.length > 0 ? (
          <div className="pb-20">
            {/* Table Header */}
            <div className="grid grid-cols-[16px_4fr_3fr_2fr_minmax(120px,1fr)] gap-4 px-4 py-2 border-b border-zinc-700 text-sm text-secondary-text uppercase mb-2">
              <div>#</div>
              <div>Title</div>
              <div>Album</div>
              <div>Date Added</div>
              <div className="flex justify-end"><Clock className="w-4 h-4" /></div>
            </div>

            {/* Song Rows */}
            {likedSongs.map((song, index) => (
              <div
                key={song.id}
                onMouseEnter={() => setHoveredRow(song.id)}
                onMouseLeave={() => setHoveredRow(null)}
                onClick={() => handlePlaySong(song)}
                className="grid grid-cols-[16px_4fr_3fr_2fr_minmax(120px,1fr)] gap-4 px-4 py-2 rounded hover:bg-zinc-800 group transition-colors cursor-pointer items-center"
              >
                {/* Play Number */}
                <div className="flex items-center justify-center">
                  {hoveredRow === song.id ? (
                    <Play className="w-4 h-4 fill-white text-white" />
                  ) : (
                    <span className="text-secondary-text text-sm">{index + 1}</span>
                  )}
                </div>

                {/* Title and Artist */}
                <div className="flex items-center gap-3">
                  <Image 
                    src={song.cover_image_url || '/placeholder.jpg'} 
                    alt={song.title}
                    width={40}
                    height={40}
                    className="w-10 h-10 rounded object-cover"
                  />
                  <div>
                    <div className="text-white font-medium">{song.title}</div>
                    <div className="text-sm text-secondary-text">{song.artist}</div>
                  </div>
                </div>

                {/* Album */}
                <div className="text-sm text-secondary-text">{song.album || song.title}</div>

                {/* Date Added */}
                <div className="text-sm text-secondary-text">
                  {song.created_at ? formatDate(song.created_at) : 'Recently'}
                </div>

                {/* Duration and Like */}
                <div className="flex items-center justify-end gap-4">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUnlike(song.id);
                    }}
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Heart className="w-4 h-4 fill-red-500 text-red-500 hover:scale-110 transition-transform" />
                  </button>
                  <span className="text-sm text-secondary-text">
                    {song.duration ? formatDuration(song.duration) : '0:00'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Heart className="w-16 h-16 text-zinc-700 mb-4" />
            <h2 className="text-2xl font-bold mb-2">No liked songs yet</h2>
            <p className="text-secondary-text">Songs you like will appear here</p>
          </div>
        )}
      </div>
    </div>
  );
}