import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { Menu, MenuItem } from './Menu'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/Menu',
  component: Menu,
  parameters: { layout: 'centered' },
  args: {
    label: '게시글 메뉴',
    children: (
      <>
        <MenuItem icon="edit">수정하기</MenuItem>
        <MenuItem icon="share">공유하기</MenuItem>
        <MenuItem icon="delete" destructive>
          삭제하기
        </MenuItem>
      </>
    ),
  },
} satisfies Meta<typeof Menu>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Menu — 시안의 세 항목 그대로">
        <Menu label="게시글 메뉴" data-testid="menu">
          <MenuItem icon="edit">수정하기</MenuItem>
          <MenuItem icon="share">공유하기</MenuItem>
          <MenuItem icon="delete" destructive>
            삭제하기
          </MenuItem>
        </Menu>
      </Specimen>

      <Specimen label="MenuItem Default/Destructive × Default/Disabled">
        <Menu label="상태 예시" className="w-50">
          <MenuItem icon="edit" data-testid="item-default">
            수정하기
          </MenuItem>
          <MenuItem icon="edit" disabled data-testid="item-disabled">
            수정하기
          </MenuItem>
          <MenuItem icon="delete" destructive data-testid="item-destructive">
            삭제하기
          </MenuItem>
          <MenuItem icon="delete" destructive disabled data-testid="item-destructive-disabled">
            삭제하기
          </MenuItem>
        </Menu>
      </Specimen>
    </Stage>
  )
}

export const AllStates: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    const menu = canvas.getByTestId('menu')

    /* width 200 / cornerRadius 12 / padding [8,0] / stroke 1 */
    await expectStyle(menu, {
      width: '200px',
      borderRadius: '12px',
      paddingTop: '8px',
      paddingLeft: '0px',
      backgroundColor: tokenRgb('color-background-surface'),
      borderTopWidth: '1px',
      borderTopColor: tokenRgb('color-border-default'),
    })
    await expect(getComputedStyle(menu).boxShadow).toContain('0px 4px 12px')
    await expect(menu).toHaveAttribute('role', 'menu')

    /* MenuItem: height 40 / padding [0,16] / gap 8 / body-lg */
    await expectStyle(canvas.getByTestId('item-default'), {
      height: '40px',
      paddingLeft: '16px',
      columnGap: '8px',
      fontSize: '16px',
      fontWeight: '400',
      color: tokenRgb('color-text-default'),
    })
    await expectStyle(canvas.getByTestId('item-destructive'), {
      color: tokenRgb('color-text-error'),
    })
    for (const id of ['item-disabled', 'item-destructive-disabled']) {
      await expectStyle(canvas.getByTestId(id), { color: tokenRgb('color-text-disabled') })
    }

    /* 아이콘 20 */
    await expect(
      canvas.getByTestId('item-default').querySelector('svg'),
    ).toHaveAttribute('width', '20')

    /* 포커스 링은 반드시 안쪽에 그려야 한다. 행이 부모 폭을 꽉 채우기 때문에
       바깥으로 내보내면 Bottom Sheet 처럼 clip 이 걸린 부모에서 잘린다. */
    const item = canvas.getByTestId('item-default')
    item.focus()
    await expectStyle(item, {
      outlineWidth: '2px',
      outlineOffset: '-2px',
      outlineColor: tokenRgb('color-border-brand'),
    })
  },
}
