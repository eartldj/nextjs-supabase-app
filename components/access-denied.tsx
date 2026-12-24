import Link from 'next/link'

import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { ACCESS_MESSAGES } from '@/lib/constants/access-messages'
import { HOME_PATH } from '@/lib/constants/routes'

// 권한이 없는 화면에서 보여 주는 공통 안내. 실제 차단은 DB 함수가 맡고, 화면은 안내만 한다.
export function AccessDenied() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{ACCESS_MESSAGES.TITLE}</CardTitle>
        <CardDescription>{ACCESS_MESSAGES.DESCRIPTION}</CardDescription>
      </CardHeader>
      <CardContent>
        <Button asChild variant="outline" className="w-full">
          <Link href={HOME_PATH}>{ACCESS_MESSAGES.GO_HOME}</Link>
        </Button>
      </CardContent>
    </Card>
  )
}
