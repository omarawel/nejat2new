
"use client"

import * as React from "react"
import { Check, ChevronsUpDown } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/components/ui/command"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import type { EditionInfo } from "@/app/hadith/types"

interface CollectionComboboxProps {
    editions: EditionInfo[];
    value: string;
    onChange: (value: string) => void;
}

export function CollectionCombobox({ editions, value, onChange }: CollectionComboboxProps) {
  const [open, setOpen] = React.useState(false)

  const getCollectionDisplayName = (edition: EditionInfo) => {
    if (!edition || !edition.collection?.[0]?.name || !edition.language) {
      // Fallback for when the full edition info isn't found yet or is incomplete
      return value || "Select collection..."
    }
    return `${edition.collection[0].name} (${edition.language.toUpperCase()})`
  }
  
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className="w-full justify-between"
        >
          {value
            ? getCollectionDisplayName(editions.find((edition) => edition.name === value) as EditionInfo)
            : "Select collection..."}
          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
        <Command>
          <CommandInput placeholder="Search collection..." />
          <CommandList>
            <CommandEmpty>No collection found.</CommandEmpty>
            <CommandGroup>
              {editions.map((edition) => (
                <CommandItem
                  key={edition.name}
                  value={getCollectionDisplayName(edition)}
                  onSelect={() => {
                    onChange(edition.name)
                    setOpen(false)
                  }}
                >
                  <Check
                    className={cn(
                      "mr-2 h-4 w-4",
                      value === edition.name ? "opacity-100" : "opacity-0"
                    )}
                  />
                  {getCollectionDisplayName(edition)}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
