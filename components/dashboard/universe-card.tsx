"use client";

import { useState } from "react";
import { Box, SquarePen } from "lucide-react";
import { DialogHeader } from "next/dist/client/components/react-dev-overlay/ui/components/dialog";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { UniverseEditForm } from "@/components/dashboard/universe-edit-form";
import { Portfolio } from "@/lib/types/portfolio";
import { PortfolioUniverse } from "@/lib/types/portfolio-universe";

type UniverseCardProps = {
  universe: PortfolioUniverse;
  portfolio: Portfolio;
};

export default function UniverseCard({
  universe,
  portfolio,
}: UniverseCardProps) {
  const [editUniverseNameDialogOpen, setEditUniverseNameDialogOpen] =
    useState(false);

  return (
    <>
      <Card className="p-2 rounded-md">
        <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold truncate">
              {universe.name}
            </h2>
            <Button
              variant="ghost"
              onClick={() => {
                setEditUniverseNameDialogOpen(true);
              }}
              className="w-5 h-5 text-muted-foreground"
            >
              <SquarePen />
            </Button>
            <Badge
              variant="outline"
              className="text-xs flex items-center gap-1"
            >
              <Box size={12} /> {universe.universeSecurities.length} Stocks
            </Badge>
          </div>
        </CardContent>
      </Card>
      <Dialog
        open={editUniverseNameDialogOpen}
        onOpenChange={setEditUniverseNameDialogOpen}
      >
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Edit Universe</DialogTitle>
          </DialogHeader>
          <UniverseEditForm
            portfolio={portfolio}
            onSuccess={() => setEditUniverseNameDialogOpen(false)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
