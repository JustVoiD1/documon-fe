"use client"

import { useState, useRef, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { IconDots, IconTrash, IconMessage, IconPencil, IconPin } from "@tabler/icons-react"
import { deleteChat, renameChat, pinChat, unpinChat } from "@/lib/chats/actions"

function RecentsItem({
  item,
  isActive,
  isMobile,
  onDelete,
}: {
  item: { id: string; title: string | null; is_pinned: boolean; updated_at: Date }
  isActive: boolean
  isMobile: boolean
  onDelete: (id: string) => void
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [title, setTitle] = useState(item.title || "")
  const [isSaving, setIsSaving] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const router = useRouter()

  useEffect(() => {
    if (isEditing) {
      setTitle(item.title || "")
      setTimeout(() => {
        inputRef.current?.focus()
        inputRef.current?.select()
      }, 50)
    }
  }, [isEditing, item.title])

  const handleSave = async () => {
    const trimmedTitle = title.trim()
    if (!trimmedTitle || trimmedTitle === item.title) {
      setIsEditing(false)
      setTitle(item.title || "")
      return
    }

    setIsSaving(true)
    try {
      const res = await renameChat(item.id, trimmedTitle)
      if (res.success) {
        setIsEditing(false)
        router.refresh()
      } else {
        setTitle(item.title || "")
        setIsEditing(false)
      }
    } catch {
      setTitle(item.title || "")
      setIsEditing(false)
    } finally {
      setIsSaving(false)
    }
  }

  const handlePin = async (id: string) => {
    const res = await pinChat(id)
    if (res.success) {
      router.refresh()
    }
  }

  const handleUnpin = async (id: string) => {
    const res = await unpinChat(id)
    if (res.success) {
      router.refresh()
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      handleSave()
    } else if (e.key === "Escape") {
      e.preventDefault()
      setIsEditing(false)
      setTitle(item.title || "")
    }
  }

  if (isEditing) {
    return (
      <SidebarMenuItem className="px-2 py-1 flex items-center gap-1.5 h-8">
        <IconMessage className="h-4 w-4 shrink-0 opacity-70" />
        <input
          ref={inputRef}
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={handleSave}
          disabled={isSaving}
          className="h-7 w-full min-w-0  text-sm rounded-md bg-background px-1 text-foreground focus-visible:outline-none "
        />
      </SidebarMenuItem>
    )
  }

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={item.title || "Untitled Chat"}
        render={
          <Link
            href={`/chat/${item.id}`}
            className={`flex items-center gap-2 w-full truncate ${isActive
              ? "bg-sidebar-accent text-sidebar-accent-foreground font-semibold"
              : ""
              }`}
          />
        }
      >
        <IconMessage className="h-4 w-4 shrink-0 opacity-70" />
        <span className="truncate">{item.title || "Untitled Chat"}</span>
      </SidebarMenuButton>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <SidebarMenuAction
              showOnHover
              className="aria-expanded:bg-muted"
            />
          }
        >
          <IconDots />
          <span className="sr-only">More</span>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          className="w-fit"
          side={isMobile ? "bottom" : "right"}
          align={isMobile ? "end" : "start"}
        >
          {item.is_pinned ? (
            <DropdownMenuItem onClick={() => handleUnpin(item.id)}>
              <IconPin className="h-4 w-4 shrink-0 opacity-70" />
              <span>Unpin Chat</span>
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onClick={() => handlePin(item.id)}>
              <IconPin className="h-4 w-4 shrink-0 opacity-70" />
              <span>Pin Chat</span>
            </DropdownMenuItem>
          )}

          <DropdownMenuItem onClick={() => setIsEditing(true)}>
            <IconPencil className="h-4 w-4 shrink-0 opacity-70" />
            <span>Rename Chat</span>
          </DropdownMenuItem>

          <DropdownMenuItem variant="destructive" onClick={() => onDelete(item.id)}>
            <IconTrash className="h-4 w-4 shrink-0 opacity-70" />
            <span>Delete Chat</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  )
}

export function NavRecents({
  recents,
}: {
  recents: {
    id: string
    title: string | null
    updated_at: Date
    is_pinned: boolean
  }[]
}) {
  const { isMobile } = useSidebar()
  const pathname = usePathname()
  const router = useRouter()

  const handleDelete = async (chatId: string) => {
    const res = await deleteChat(chatId)
    if (res.success) {
      if (pathname === `/chat/${chatId}`) {
        router.push("/chat")
      } else {
        router.refresh()
      }
    }
  }

  return (
    <SidebarGroup className="group-data-[collapsible=icon]:hidden">
      <SidebarGroupLabel className="flex items-center justify-between">
        <span>Recents</span>
      </SidebarGroupLabel>
      <SidebarMenu>
        {recents.map((item) => {
          const isActive = pathname === `/chat/${item.id}`

          return (
            <RecentsItem
              key={item.id}
              item={item}
              isActive={isActive}
              isMobile={isMobile}
              onDelete={handleDelete}
            />
          )
        })}
        {recents.length === 0 && (
          <SidebarMenuItem>
            <SidebarMenuButton disabled className="text-muted-foreground text-xs italic">
              <span>No recent chats</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        )}
      </SidebarMenu>
    </SidebarGroup>
  )
}

