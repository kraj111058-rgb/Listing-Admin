import {
  FacebookIcon,
  ImageUpload,
  InputWithLabel,
  InstagramIcon,
  LinkedinIcon,
  Loader,
  TextareaWithLabel,
  TwitterIcon,
} from "@/components/common"
import { Modal } from "@/components/common/modal"
import { Button } from "@/components/ui/button"
import {
  useCreateBlogAuthor,
  useRemoveFiles,
  useUpdateBlogAuthor,
  useUploadFile,
} from "@/hooks/queries"
import { SUPABASE_CONSTANTS } from "@/lib/supabase"
import { cn } from "@/lib/utils"
import { blogAuthorSchema, type BlogAuthorFormValues } from "@/schemas/blog.schema"
import type { BlogAuthorData, CreateBlogAuthorPayload } from "@/types"
import { zodResolver } from "@hookform/resolvers/zod"
import { UserPlus } from "lucide-react"
import { useEffect, useState } from "react"
import { Controller, useForm } from "react-hook-form"

interface BlogAuthorModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  author?: BlogAuthorData | null
}

const BlogAuthorModal = ({
  open,
  onOpenChange,
  author,
}: BlogAuthorModalProps) => {
  const isEditing = Boolean(author)
  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const { mutateAsync: uploadFile, isPending: isUploading } = useUploadFile()
  const { mutateAsync: removeFiles, isPending: isRemoving } = useRemoveFiles()
  const { mutate: createAuthor, isPending: isCreating } = useCreateBlogAuthor()
  const { mutate: updateAuthor, isPending: isUpdating } = useUpdateBlogAuthor()

  const isPending = isCreating || isUpdating || isUploading || isRemoving

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<BlogAuthorFormValues>({
    resolver: zodResolver(blogAuthorSchema),
    defaultValues: {
      name: "",
      role: "",
      about: "",
      avatar: "",
      instagram: "",
      facebook: "",
      twitter: "",
      linkedin: "",
      status: "Active",
    },
  })

  useEffect(() => {
    if (!open) return

    if (author) {
      reset({
        name: author.name,
        role: author.role,
        about: author.about || "",
        avatar: author.avatar || "",
        instagram: author.instagram || "",
        facebook: author.facebook || "",
        twitter: author.twitter || "",
        linkedin: author.linkedin || "",
        status: author.status,
      })
    } else {
      reset({
        name: "",
        role: "",
        about: "",
        avatar: "",
        instagram: "",
        facebook: "",
        twitter: "",
        linkedin: "",
        status: "Active",
      })
    }
  }, [author, open, reset])

  const handleClose = (nextOpen: boolean) => {
    if (!isPending) {
      if (!nextOpen) {
        setAvatarFile(null)
      }
      onOpenChange(nextOpen)
    }
  }

  const onSubmit = async (data: BlogAuthorFormValues) => {
    let finalAvatarUrl = data.avatar
    let oldAvatarToRemove: string | null = null

    if (avatarFile) {
      const avatarRes = await uploadFile({
        file: avatarFile,
        folder: SUPABASE_CONSTANTS.STORAGE.FOLDERS.BLOG_AUTHORS,
      })
      finalAvatarUrl = avatarRes.publicUrl

      if (isEditing && author?.avatar && author.avatar !== finalAvatarUrl) {
        oldAvatarToRemove = author.avatar
      }
    } else if (isEditing && author?.avatar && !data.avatar) {
      finalAvatarUrl = ""
      oldAvatarToRemove = author.avatar
    }

    if (oldAvatarToRemove) {
      try {
        await removeFiles({ fileUrls: [oldAvatarToRemove] })
      } catch (cleanupErr) {
        console.warn("Author avatar cleanup warning:", cleanupErr)
      }
    }

    const payload: CreateBlogAuthorPayload = {
      ...data,
      avatar: finalAvatarUrl,
      about: data.about?.trim() || null,
      instagram: data.instagram?.trim() || null,
      facebook: data.facebook?.trim() || null,
      twitter: data.twitter?.trim() || null,
      linkedin: data.linkedin?.trim() || null,
    }

    const handleMutationSuccess = () => {
      setAvatarFile(null)
      reset()
      onOpenChange(false)
    }

    if (isEditing && author) {
      updateAuthor(
        { id: author.id, payload },
        { onSuccess: handleMutationSuccess }
      )
    } else {
      createAuthor(payload, { onSuccess: handleMutationSuccess })
    }
  }

  return (
    <Modal
      open={open}
      onOpenChange={handleClose}
      title={
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <UserPlus className="size-4" />
          </div>
          <span>{isEditing ? "Edit Author" : "Add Blog Author"}</span>
        </div>
      }
      description={
        isEditing
          ? `Update author profile and social details for "${author?.name}".`
          : "Create a reusable author profile for blog posts and articles."
      }
      className="max-w-lg"
      footer={
        <div className="flex items-center justify-end gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleClose(false)}
            disabled={isPending}
            className="cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={isPending}
            onClick={handleSubmit(onSubmit)}
            className="cursor-pointer font-semibold gap-1.5"
          >
            {isPending ? (
              <>
                <Loader inline size="xs" />
                <span>{isEditing ? "Saving..." : "Creating..."}</span>
              </>
            ) : (
              <span>{isEditing ? "Save Changes" : "Create Author"}</span>
            )}
          </Button>
        </div>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-1">
        {/* Author Photo */}
        <Controller
          name="avatar"
          control={control}
          render={({ field }) => (
            <ImageUpload
              id="blog-author-avatar"
              label="Author Photo"
              value={field.value}
              onChange={field.onChange}
              onFileSelect={setAvatarFile}
              error={errors.avatar?.message}
              disabled={isPending}
              description="Upload author profile picture (max. 5MB)"
              className="[&>div.flex]:flex-col! [&>div.flex]:items-center! [&>div.flex]:text-center [&>div.flex>div:first-child]:size-20! [&>div.flex>div:first-child]:rounded-full! [&>div.flex>div:last-child]:w-full [&>div.flex>div:last-child]:text-center [&>div.flex>div:last-child>div:first-child>p]:justify-center [&>div.flex>div:last-child>div:last-child]:justify-center [&>div.flex>div:last-child>div:last-child]:flex-wrap"
            />
          )}
        />

        {/* Author Name & Role */}
        <div className="grid grid-cols-1 gap-4">
          <Controller
            name="name"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                id="blog-author-name"
                type="text"
                label="Author Name"
                placeholder="e.g. Raj Sharma"
                value={field.value}
                onChange={field.onChange}
                error={errors.name?.message}
                disabled={isPending}
              />
            )}
          />

          <Controller
            name="role"
            control={control}
            render={({ field }) => (
              <InputWithLabel
                id="blog-author-role"
                type="text"
                label="Author Role / Designation"
                placeholder="e.g. Senior Business Strategist"
                value={field.value}
                onChange={field.onChange}
                error={errors.role?.message}
                disabled={isPending}
              />
            )}
          />
        </div>

        {/* Author About (Optional) */}
        <Controller
          name="about"
          control={control}
          render={({ field }) => (
            <TextareaWithLabel
              id="blog-author-about"
              label="Author About (Optional)"
              placeholder="Write a brief bio or background about the author..."
              rows={3}
              value={field.value}
              onChange={field.onChange}
              error={errors.about?.message}
              disabled={isPending}
            />
          )}
        />

        {/* Author Social Links */}
        <div className="pt-3 border-t border-border space-y-3">
          <span className="text-xs font-semibold text-muted-foreground block">
            Author Social Profiles (Optional)
          </span>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Controller
              name="linkedin"
              control={control}
              render={({ field }) => (
                <InputWithLabel
                  id="blog-author-linkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/username"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.linkedin?.message}
                  disabled={isPending}
                  leftElement={<LinkedinIcon className="size-3.5" />}
                />
              )}
            />

            <Controller
              name="twitter"
              control={control}
              render={({ field }) => (
                <InputWithLabel
                  id="blog-author-twitter"
                  type="url"
                  placeholder="https://x.com/username"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.twitter?.message}
                  disabled={isPending}
                  leftElement={<TwitterIcon className="size-3.5" />}
                />
              )}
            />

            <Controller
              name="instagram"
              control={control}
              render={({ field }) => (
                <InputWithLabel
                  id="blog-author-instagram"
                  type="url"
                  placeholder="https://instagram.com/username"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.instagram?.message}
                  disabled={isPending}
                  leftElement={<InstagramIcon className="size-3.5" />}
                />
              )}
            />

            <Controller
              name="facebook"
              control={control}
              render={({ field }) => (
                <InputWithLabel
                  id="blog-author-facebook"
                  type="url"
                  placeholder="https://facebook.com/username"
                  value={field.value}
                  onChange={field.onChange}
                  error={errors.facebook?.message}
                  disabled={isPending}
                  leftElement={<FacebookIcon className="size-3.5" />}
                />
              )}
            />
          </div>
        </div>

        {/* Author Status */}
        <Controller
          name="status"
          control={control}
          render={({ field }) => (
            <div className="flex items-center justify-between p-3.5 rounded-xl border border-border bg-muted/20">
              <div className="space-y-0.5">
                <span className="text-xs font-bold text-foreground block">
                  Author Status
                </span>
                <p className="text-[11px] text-muted-foreground">
                  {field.value === "Active"
                    ? "Active and available for blog posts"
                    : "Hidden from author selection dropdown"}
                </p>
              </div>
              <div className="flex items-center gap-1 bg-background p-1 border border-border rounded-lg">
                <button
                  type="button"
                  onClick={() => field.onChange("Active")}
                  className={cn(
                    "px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer",
                    field.value === "Active"
                      ? "bg-emerald-600 text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Active
                </button>
                <button
                  type="button"
                  onClick={() => field.onChange("Inactive")}
                  className={cn(
                    "px-3 py-1 text-xs font-semibold rounded-md transition-all cursor-pointer",
                    field.value === "Inactive"
                      ? "bg-rose-600 text-white shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  Inactive
                </button>
              </div>
            </div>
          )}
        />
      </form>
    </Modal>
  )
}

export default BlogAuthorModal
