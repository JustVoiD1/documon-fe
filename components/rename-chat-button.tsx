import { Button } from "@/components/ui/button"
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldGroup } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { DropdownMenuItem } from "./ui/dropdown-menu"
import { IconPencil } from "@tabler/icons-react"

export default function RenameChatButton({ chatId, currentTitle }: { chatId: string, currentTitle: string | null }) {
    return (
        <Dialog>
            <form>
                <DialogTrigger render={<Button variant="ghost"><IconPencil className="h-4 w-4 shrink-0 opacity-70" /><span>Rename Chat</span></Button>} />
                <DialogContent className="sm:max-w-sm">
                    <DialogHeader>
                        <DialogTitle>Rename Chat</DialogTitle>
                        <DialogDescription>
                            Give a new Chat name
                        </DialogDescription>
                    </DialogHeader>
                    <Field>
                        <Label htmlFor="name-1">Name</Label>
                        <Input id="name-1" name="name" defaultValue="Pedro Duarte" />
                    </Field>
                    <DialogFooter>
                        <DialogClose render={<Button variant="outline">Cancel</Button>} />
                        <Button type="submit">Save changes</Button>
                    </DialogFooter>
                </DialogContent>
            </form>
        </Dialog>
    )
}
