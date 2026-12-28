"use client";

import Image from "next/image";
import { useEffect, useId, useState } from "react";
import type { ListedProject } from "@/content/projects";
import styles from "./admin.module.css";
import { SelectField, TextField } from "./fields";
import { PHOTO_TYPES, shrinkPhoto } from "./shrink-photo";

type Preview = { src: string; width: number; height: number };

/** Picks a picture that comes with the site, or adds a photo from this device. */
export function PictureField({
  options,
  own,
  choice,
  saved,
}: {
  options: Record<string, string>;
  own: string;
  choice: string;
  saved: ListedProject["picture"];
}) {
  const id = useId();
  const [picked, setPicked] = useState(choice);
  const [added, setAdded] = useState<Preview | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (added) return () => URL.revokeObjectURL(added.src);
  }, [added]);

  const choose = async (input: HTMLInputElement) => {
    const file = input.files?.[0];
    setAdded(null);
    setNote(file ? "Preparing the photo…" : "");
    // Stops the form from being sent with the full-size photo.
    input.setCustomValidity(file ? "The photo is still being prepared." : "");
    if (!file) return;

    const result = await shrinkPhoto(file);
    // Another photo or picture was picked in the meantime.
    if (!input.isConnected || input.files?.[0] !== file) return;
    input.setCustomValidity("");
    if ("problem" in result) {
      input.value = "";
      setNote(result.problem);
      return;
    }
    const small = new DataTransfer();
    small.items.add(result.file);
    input.files = small.files;
    setNote("");
    setAdded({ ...result, src: URL.createObjectURL(result.file) });
  };

  const shown = added ?? (saved && { ...saved, src: `/api/pictures/${saved.id}` });
  return (
    <>
      <SelectField
        label="Picture"
        name="image"
        options={options}
        defaultValue={choice}
        onChange={(event) => {
          setPicked(event.target.value);
          // The file box empties when it is hidden, so the preview goes with it.
          setAdded(null);
          setNote("");
        }}
      />
      {picked === own && (
        <div className={styles.photo}>
          {shown && (
            <Image src={shown.src} width={shown.width} height={shown.height} alt="" unoptimized />
          )}
          <div>
            <label htmlFor={id}>{saved ? "Replace the photo" : "Photo"}</label>
            <input
              id={id}
              name="photo"
              type="file"
              accept={PHOTO_TYPES}
              required={!saved}
              aria-describedby={`${id}-hint`}
              onChange={(event) => choose(event.currentTarget)}
            />
            <p id={`${id}-hint`} className={styles.hint}>
              JPEG, PNG or WebP, up to 15 MB. Wide photos look best.
            </p>
            <p role="status" className={styles.note}>
              {note}
            </p>
          </div>
          <TextField
            label="Photo description"
            name="photoAlt"
            required
            maxLength={200}
            defaultValue={saved?.alt}
            hint="Says what is in the photo, for visitors who can't see it."
          />
        </div>
      )}
    </>
  );
}
