"use client";

import React from "react";
import { Plus } from "lucide-react";
import { Button, type ButtonProps } from "@/components/ui/button";

interface CreateDocButtonProps extends Omit<ButtonProps, "onClick"> {
  creating: boolean;
  onCreate: () => void;
}

export function CreateDocButton({
  creating,
  onCreate,
  ...props
}: CreateDocButtonProps) {
  return (
    <Button onClick={onCreate} disabled={creating} {...props}>
      <Plus className="h-4 w-4" />
      {creating ? "Creating..." : "New Document"}
    </Button>
  );
}
