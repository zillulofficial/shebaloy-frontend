"use client";

import { doctorService } from "@/src/apiservice/doctorService";
import { PictureField } from "@/src/components/forms/PictureField";
import { Avatar } from "@/src/components/shared/Avatar";
import { useAction } from "@/src/hooks/useAction";
import { doctorPhoto, squarePhoto } from "@/src/lib/photo";
import type { Doctor } from "@/src/types/people.types";

/** The photo patients see. Administrators change any doctor's, doctors change their own. */
export function PhotoField({ doctor, own }: { doctor: Doctor; own?: boolean }) {
  const id = own ? "me" : doctor._id;
  const save = useAction((photo: Blob) => doctorService.savePhoto(id, photo));
  const remove = useAction(() => doctorService.removePhoto(id));
  return (
    <PictureField kind="photo" has={Boolean(doctor.photoVersion)} pending={save.isPending || remove.isPending} prepare={squarePhoto} onSave={save.mutate} onRemove={() => remove.mutate(undefined)}>
      <Avatar name={doctor.name} photo={doctorPhoto(doctor)} className="size-20 bg-card text-xl" />
    </PictureField>
  );
}
