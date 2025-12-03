"use client";

import React, { useState, ChangeEvent, FormEvent } from "react";
import { Loader2 } from "lucide-react";

import { db, auth } from "../../../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export default function SongUploadForm() {
  const [formData, setFormData] = useState({
    title: "",
    artist: "",
    album: "",
    genre: "",
  });

  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [coverFile, setCoverFile] = useState<File | null>(null);

  const [uploading, setUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState("");

  const uploadToCloudinary = async (file: File, preset: string) => {
    const data = new FormData();
    data.append("file", file);
    data.append("upload_preset", preset);

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/dwueabfvm/upload",
      { method: "POST", body: data }
    );
    const json = await res.json();
    return json.secure_url;
  };

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>, type: "audio" | "cover") => {
    const file = e.target.files?.[0] || null;
    if (type === "audio") setAudioFile(file);
    else setCoverFile(file);
  };

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    setUploading(true);
    setUploadMessage("Uploading...");

    try {
      const user = auth.currentUser;
      if (!user) throw new Error("Please login first!");

      let audioUrl = "";
      let coverUrl = "";

      if (audioFile) audioUrl = await uploadToCloudinary(audioFile, "audio_upload");
      if (coverFile) coverUrl = await uploadToCloudinary(coverFile, "cover_upload");

      await addDoc(collection(db, "upload_songs"), {
        ...formData,
        audio_url: audioUrl || null,
        cover_url: coverUrl || null,
        user_id: user.uid,
        created_at: serverTimestamp(),
      });

      setUploadMessage("Uploaded Successfully!");
      setFormData({ title: "", artist: "", album: "", genre: "" });
      setAudioFile(null);
      setCoverFile(null);
    } catch (err: any) {
      setUploadMessage("Error: " + err.message);
    }

    setUploading(false);
  };

  return (
    <div className="flex justify-center items-center min-h-screen bg-[#121212] px-4">
      <form
        onSubmit={handleUpload}
        className="bg-[#1e1e1e] p-8 rounded-xl shadow-lg w-full max-w-md flex flex-col gap-4"
      >
        <h2 className="text-2xl font-bold text-white mb-4 text-center">Upload Your Song</h2>

        <input
          type="text"
          name="title"
          placeholder="Song Title"
          value={formData.title}
          onChange={handleChange}
          required
          className="bg-[#2a2a2a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500 placeholder:text-gray-400"
        />
        <input
          type="text"
          name="artist"
          placeholder="Artist"
          value={formData.artist}
          onChange={handleChange}
          required
          className="bg-[#2a2a2a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500 placeholder:text-gray-400"
        />
        <input
          type="text"
          name="album"
          placeholder="Album"
          value={formData.album}
          onChange={handleChange}
          className="bg-[#2a2a2a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500 placeholder:text-gray-400"
        />
        <input
          type="text"
          name="genre"
          placeholder="Genre"
          value={formData.genre}
          onChange={handleChange}
          className="bg-[#2a2a2a] text-white p-3 rounded focus:outline-none focus:ring-2 focus:ring-green-500 placeholder:text-gray-400"
        />

        {/* Updated Audio File Input with Label */}
        <div className="flex items-center gap-2">
          <label htmlFor="audio-file" className="text-white w-24 font-medium">
            Audio:
          </label>
          <input
            type="file"
            id="audio-file"
            name="audio"
            accept="audio/*"
            onChange={(e) => handleFileChange(e, "audio")}
            required
            className="text-white flex-grow"
          />
        </div>
        
        {/* Updated Cover Image File Input with Label */}
        <div className="flex items-center gap-2">
          <label htmlFor="cover-file" className="text-white w-24 font-medium">
            Cover Image:
          </label>
          <input
            type="file"
            id="cover-file"
            name="cover"
            accept="image/*"
            onChange={(e) => handleFileChange(e, "cover")}
            className="text-white flex-grow"
          />
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="bg-green-500 hover:bg-green-600 transition-colors text-white font-semibold py-3 rounded flex items-center justify-center gap-2 disabled:opacity-50"
        >
          {uploading ? <Loader2 className="animate-spin h-5 w-5" /> : "Upload"}
        </button>

        {uploadMessage && (
          <p
            className={`text-center ${
              uploadMessage.includes("Error") ? "text-red-500" : "text-green-500"
            } font-medium`}
          >
            {uploadMessage}
          </p>
        )}
      </form>
    </div>
  );
}