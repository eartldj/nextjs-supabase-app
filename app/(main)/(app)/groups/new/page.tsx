import { GroupForm } from '@/components/group/group-form'
import { PAGE_TITLES } from '@/lib/constants/pages'

export default function GroupNewPage() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-xl font-semibold">{PAGE_TITLES.GROUP_NEW}</h1>
      <GroupForm />
    </div>
  )
}
