"use client";

import { PlayerContext } from "@/layouts/FrontedLayout";
import Image from "next/image";
import React, { useContext, useEffect, useRef, useState } from "react";
import {
  IoMdPause,
  IoMdPlay,
  IoMdSkipBackward,
  IoMdSkipForward,
  IoMdVolumeHigh,
  IoMdVolumeOff,
  IoMdHeart,
  IoMdHeartEmpty,
  IoMdDownload,
} from "react-icons/io";
import { LuRepeat, LuRepeat1 } from "react-icons/lu";
import { MdOutlineQueueMusic } from "react-icons/md";
import { auth } from "../../firebase/config";
import { Song as TSong } from "@/types/song";

export default function MusicPlayer() {
  const audioref = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(75);
  const [previousVolume, setPreviousVolume] = useState(75);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [repeatSong, setRepeatSong] = useState(true);
  const [likedSongs, setLikedSongs] = useState<TSong[]>([]);
  const [downloadedSongs, setDownloadedSongs] = useState<string[]>([]);

  const context = useContext(PlayerContext);
  if (!context) throw new Error("PlayerContext must be used within PlayerProvider");

  const { currentMusic, playNext, playPrevious, setQueueModal, queueModal } = context;

  // Load liked songs from localStorage
  useEffect(() => {
    const stored = localStorage.getItem("likedSongs");
    if (stored) setLikedSongs(JSON.parse(stored));
  }, []);

  // Audio events
  useEffect(() => {
    const audio = audioref.current;
    if (!audio) return;

    const handleTimeUpdate = () => setCurrentTime(audio.currentTime);
    const handleLoadedMetadata = () => setDuration(audio.duration);
    const handleEnded = () => {
      if (repeatSong) {
        audio.currentTime = 0;
        audio.play();
      } else {
        playNext();
      }
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("ended", handleEnded);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("ended", handleEnded);
    };
  }, [repeatSong, playNext]);

  // Autoplay on song change
  useEffect(() => {
    const audio = audioref.current;
    if (!audio || !currentMusic) return;
    audio.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
  }, [currentMusic]);

  // Format time display
  const formatTime = (time: number) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60).toString().padStart(2, "0");
    return `${minutes}:${seconds}`;
  };

  // Play/pause
  const togglePlay = () => {
    if (!audioref.current || !auth.currentUser) return alert("Login to play music");
    if (isPlaying) audioref.current.pause();
    else audioref.current.play();
    setIsPlaying(!isPlaying);
  };

  // Volume control
  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const vol = parseInt(e.target.value);
    setVolume(vol);
    if (audioref.current) audioref.current.volume = vol / 100;
  };

  const toggleMute = () => {
    if (volume === 0) {
      setVolume(previousVolume);
      if (audioref.current) audioref.current.volume = previousVolume / 100;
    } else {
      setPreviousVolume(volume);
      setVolume(0);
      if (audioref.current) audioref.current.volume = 0;
    }
  };

  // Seek
  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTime = parseFloat(e.target.value);
    if (audioref.current) audioref.current.currentTime = newTime;
    setCurrentTime(newTime);
  };

  // Like song
  const handleLike = (song: TSong) => {
    if (!auth.currentUser) return alert("Login to like the song");
    if (!song) return;

    let updatedLikes: TSong[];
    if (likedSongs.find((s) => s.id === song.id)) {
      updatedLikes = likedSongs.filter((s) => s.id !== song.id);
    } else {
      updatedLikes = [...likedSongs, song];
    }
    setLikedSongs(updatedLikes);
    localStorage.setItem("likedSongs", JSON.stringify(updatedLikes));
  };

  // Download song
  const handleDownload = (song: TSong) => {
    if (!auth.currentUser) return alert("Login to download the song");
    if (!song.audio_url) return;

    const link = document.createElement("a");
    link.href = song.audio_url;
    link.download = `${song.title} - ${song.artist}.mp3`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadedSongs((prev) => (prev.includes(song.id) ? prev : [...prev, song.id]));
  };

  if (!currentMusic) return null;

  const isLiked = likedSongs.find((s) => s.id === currentMusic.id);
  const isDownloaded = downloadedSongs.includes(currentMusic.id);

  return (
    <div className="fixed bottom-0 left-0 w-full bg-black text-white px-4 py-3 shadow-md z-50">
      <audio src={currentMusic.audio_url || ""} ref={audioref} />
      <div className="max-w-8xl w-[95%] mx-auto flex flex-col md:flex-row gap-4 md:gap-0 items-center justify-between">
        {/* Song info */}
        <div className="flex gap-4 items-center">
          <Image
            src={currentMusic.cover_image_url || ""}
            width={500}
            height={500}
            alt="cover-image"
            className="w-14 h-14 object-cover rounded-md"
          />
          <div className="text-sm">
            <p className="text-white font-semibold">{currentMusic.title}</p>
            <p className="text-secondary-text text-sm">{currentMusic.artist}</p>
          </div>
        </div>

        {/* Controls */}
        <div className="max-w-[400px] w-full flex flex-col gap-3 items-center">
          <div className="flex gap-4 items-center">
            <button onClick={playPrevious} className="text-xl text-secondary-text">
              <IoMdSkipBackward />
            </button>
            <button
              onClick={togglePlay}
              className="text-xl bg-white text-black w-10 h-10 rounded-full grid place-items-center"
            >
              {isPlaying ? <IoMdPause /> : <IoMdPlay />}
            </button>
            <button onClick={playNext} className="text-xl text-secondary-text">
              <IoMdSkipForward />
            </button>
          </div>
          <div className="flex w-full items-center gap-2">
            <span className="text-sm text-secondary-text">{formatTime(currentTime)}</span>
            <input
              type="range"
              min={0}
              max={duration}
              value={currentTime}
              onChange={handleSeek}
              className="w-full h-1 bg-zinc-700 rounded appearance-none accent-white"
            />
            <span className="text-sm text-secondary-text">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Volume + Like + Download */}
        <div className="flex items-center gap-4">
          {/* Repeat */}
          {repeatSong ? (
            <button onClick={() => setRepeatSong(false)} className="text-primary">
              <LuRepeat1 />
            </button>
          ) : (
            <button onClick={() => setRepeatSong(true)}>
              <LuRepeat />
            </button>
          )}

          {/* Queue */}
          <button onClick={() => setQueueModal(!queueModal)} className="text-secondary-text text-xl">
            <MdOutlineQueueMusic />
          </button>

          {/* Like */}
          <button onClick={() => handleLike(currentMusic)} className="text-red-500 text-xl">
            {isLiked ? <IoMdHeart /> : <IoMdHeartEmpty />}
          </button>

          {/* Download */}
          <button onClick={() => handleDownload(currentMusic)} className="text-secondary-text text-xl">
            {isDownloaded ? "✔️" : <IoMdDownload />}
          </button>

          {/* Volume */}
          {volume === 0 ? (
            <button onClick={toggleMute} className="text-secondary-text text-xl">
              <IoMdVolumeOff />
            </button>
          ) : (
            <button onClick={toggleMute} className="text-secondary-text text-xl">
              <IoMdVolumeHigh />
            </button>
          )}
          <input
            type="range"
            min={0}
            max={100}
            value={volume}
            onChange={handleVolumeChange}
            className="w-[100px] h-1 bg-zinc-700 rounded appearance-none accent-white"
          />
        </div>
      </div>
    </div>
  );
}
