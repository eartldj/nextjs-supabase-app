'use client'

import { useMemo, useState } from 'react'

import { ModalDialog } from '@/components/modal-dialog'
import { ActionNotice } from '@/components/admin/action-notice'
import { UserDetail } from '@/components/admin/users/user-detail'
import { UserFilters } from '@/components/admin/users/user-filters'
import { UserTable } from '@/components/admin/users/user-table'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { FILTER_ALL, filterUsers, type FilterValue } from '@/lib/admin/filter'
import { ADMIN_MESSAGES } from '@/lib/constants/admin-messages'
import type { UserStatus } from '@/lib/constants/status'
import type { AdminUserRow } from '@/lib/data/repository'
import { useUserManager } from '@/lib/hooks/use-user-manager'

type UserManager = ReturnType<typeof useUserManager>

// 정지 중이면 해제 문구를, 아니면 정지 문구를 고른다.
function toggleCopy(resumeMode: boolean) {
  return resumeMode
    ? {
        title: ADMIN_MESSAGES.RESUME_USER_TITLE,
        description: ADMIN_MESSAGES.RESUME_USER_DESCRIPTION,
        label: ADMIN_MESSAGES.RESUME_USER,
      }
    : {
        title: ADMIN_MESSAGES.SUSPEND_USER_TITLE,
        description: ADMIN_MESSAGES.SUSPEND_USER_DESCRIPTION,
        label: ADMIN_MESSAGES.SUSPEND_USER,
      }
}

function UserDialogs({ manager }: { manager: UserManager }) {
  const copy = toggleCopy(manager.resumeMode)
  return (
    <>
      <ModalDialog
        closeLabel={ADMIN_MESSAGES.CLOSE}
        closeContent={ADMIN_MESSAGES.CLOSE}
        open={manager.detail !== null}
        title={ADMIN_MESSAGES.DETAIL}
        onClose={manager.closeDetail}
      >
        {manager.detail && <UserDetail row={manager.detail} />}
      </ModalDialog>
      <ConfirmDialog
        open={manager.toggleTarget !== null}
        onOpenChange={(open) => {
          if (!open) manager.dismissToggle()
        }}
        title={copy.title}
        description={copy.description}
        confirmLabel={copy.label}
        destructive={!manager.resumeMode}
        onConfirm={manager.confirmToggle}
      />
    </>
  )
}

export function UsersManager({ rows }: { rows: AdminUserRow[] }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<FilterValue<UserStatus>>(FILTER_ALL)
  const manager = useUserManager()
  const visible = useMemo(
    () => filterUsers(rows, query, status),
    [rows, query, status],
  )

  return (
    <div className="flex flex-col gap-4">
      <UserFilters
        query={query}
        status={status}
        onQuery={setQuery}
        onStatus={setStatus}
      />
      <ActionNotice message={manager.notice} />
      <UserTable
        rows={visible}
        onDetail={manager.openDetail}
        onToggle={manager.askToggle}
        isPending={manager.isPending}
      />
      <UserDialogs manager={manager} />
    </div>
  )
}
