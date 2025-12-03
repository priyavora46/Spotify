import { db } from "../firebase/config";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

export interface UploadSongParams {
  audioUrl: string; 
  coverUrl?: string;
  title: string;
  artist: string;
  userId: string;
}

export const uploadSongToFirebase = async ({
  audioUrl,
  coverUrl = "",
  title,
  artist,
  userId,
}: UploadSongParams): Promise<void> => {
  try {
    await addDoc(collection(db, "uploaded_songs"), {
      title: title.trim(),
      artist: artist.trim(),
      audio_url: audioUrl,
      cover_url: coverUrl,
      user_id: userId,
      created_at: serverTimestamp(),
    });
  } catch (error) {
    console.error("Upload failed:", error);
    throw error;
  }
};
