"use client"

import { Card, CardContent } from "@/components/ui/card";
import {Portfolio} from "@/lib/types/portfolio";
import {
  Box,
  SquarePen,
} from "lucide-react";
import {Badge} from "@/components/ui/badge";
import * as React from "react";
import {Button} from "@/components/ui/button";
import {useState} from "react";
import {Dialog, DialogContent, DialogTitle} from "@/components/ui/dialog";
import {DialogHeader} from "next/dist/client/components/react-dev-overlay/ui/components/dialog";
import {PortfolioUniverse} from "@/lib/types/portfolio-universe";
import {EditPortfolioUniverseForm} from "@/components/dashboard/edit-universe-form";

export default function PortfolioUniverseCard({ universe, portfolio }: { universe: PortfolioUniverse, portfolio: Portfolio }) {
  const [editUniverseNameDialogOpen, setEditUniverseNameDialogOpen] = useState(false);

  return (
    <>
      <Card className="p-2 rounded-md">
        <CardContent className="p-0 flex flex-col lg:flex-row items-start gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base md:text-lg font-semibold truncate">{universe.name}</h2>
            <Button
              variant="ghost"
              onClick={() => {
                setEditUniverseNameDialogOpen(true);
              }}
              className="w-5 h-5 text-muted-foreground"
            >
              <SquarePen />
            </Button>
            <Badge variant="outline" className="text-xs flex items-center gap-1">
              <Box size={12} /> {universe.universeSecurities.length} Stocks
            </Badge>
          </div>
        </CardContent>
      </Card>
      <Dialog open={editUniverseNameDialogOpen} onOpenChange={setEditUniverseNameDialogOpen}>
        <DialogContent className="sm:max-w-[425px] sm:rounded-lg">
          <DialogHeader>
            <DialogTitle>Edit Universe</DialogTitle>
          </DialogHeader>
          <EditPortfolioUniverseForm portfolio={portfolio} onSuccess={()=>setEditUniverseNameDialogOpen(false)}/>
        </DialogContent>
      </Dialog>
    </>
  );
}
