"use client";

import Link from "next/link";
import React from "react";
import { AiFillHome } from "react-icons/ai";
import { BiLibrary } from "react-icons/bi";
import { MdUpload } from "react-icons/md";
import useUserSession from "../../custom-hooks/useUserSession";

export default function Sidebar() {
  const { user } = useUserSession();

  return (
    <aside className="hidden lg:block fixed left-0 top-15 w-64 h-screen bg-black border-r-2 p-6">
      <nav className="space-y-6">
        {/* Home Link */}
        <Link
          href="/"
          className="flex items-center gap-4 text-secondary-text hover:text-white transition-colors group"
        >
          <AiFillHome className="text-2xl" />
          <span className="font-semibold">Home</span>
        </Link>

        {/* Library Link */}
        <Link
          href="/library"
          className="flex items-center gap-4 text-secondary-text hover:text-white transition-colors group"
        >
          <BiLibrary className="text-2xl" />
          <span className="font-semibold">Your Library</span>
        </Link>

        {/* Upload Link - Only show when logged in */}
        {user && (
          <Link
            href="/upload"
            className="flex items-center gap-4 text-secondary-text hover:text-white transition-colors group"
          >
            <MdUpload className="text-2xl" />
            <span className="font-semibold">Upload Song</span>
          </Link>
        )}

        {/* Divider */}
        <div className="border-t border-secondary-text/30 pt-6">
          <p className="text-secondary-text text-sm mb-4">Your Playlists</p>
          {user ? (
            <div className="space-y-3">
              {/* Liked Songs Link */}
              <Link
                href="/liked"
                className="text-secondary-text hover:text-white cursor-pointer text-sm block"
              >
                Liked Songs
              </Link>

              
              
            </div>
          ) : (
            <p className="text-secondary-text text-sm">Login to see your playlists</p>
          )}
        </div>
      </nav>
    </aside>
  );
}
