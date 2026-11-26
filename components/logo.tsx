"use client"

import * as React from "react"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { IconSelector, IconPlus } from "@tabler/icons-react"

export function Logo({
  logo,
}: {
  logo: {
    name: string
    icon: React.ReactNode
  }
}) {
  const { isMobile } = useSidebar()
  return (
    <SidebarMenu>
      <SidebarMenuItem className="flex justify-between items-center gap-3">

        <div className="flex aspect-square size-8 items-center justify-center rounded-full text-sidebar-primary-foreground">
          {logo.icon}
        </div>
        <div className="grid flex-1 text-left text-sm leading-tight">
          <span className="truncate font-medium">{logo.name}</span>
        </div>


      </SidebarMenuItem>
    </SidebarMenu>
  )
}
