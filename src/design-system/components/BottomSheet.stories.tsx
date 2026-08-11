import type { Meta, StoryObj } from '@storybook/nextjs-vite'
import { expect } from 'storybook/test'

import { tokenRgb } from '../tokens'
import { BottomSheet } from './BottomSheet'
import { MenuItem } from './Menu'
import { SelectItem } from './Select'
import { Specimen, Stage, expectStyle } from './story-ui'

const meta = {
  title: 'Components/BottomSheet',
  component: BottomSheet,
  parameters: { layout: 'centered' },
  args: {
    label: '게시글 메뉴',
    children: (
      <>
        <MenuItem icon="edit">수정하기</MenuItem>
        <MenuItem icon="share">공유하기</MenuItem>
        <MenuItem icon="bookmark">북마크</MenuItem>
        <MenuItem icon="delete" destructive>
          삭제하기
        </MenuItem>
      </>
    ),
  },
} satisfies Meta<typeof BottomSheet>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {
  decorators: [
    (Story) => (
      <div className="bg-background-default w-96 pt-8">
        <Story />
      </div>
    ),
  ],
}

function Gallery() {
  return (
    <Stage>
      <Specimen label="Bottom Sheet — 시안의 네 항목 그대로" className="flex-col">
        <div className="w-96">
          <BottomSheet label="게시글 메뉴" data-testid="sheet">
            <MenuItem icon="edit">수정하기</MenuItem>
            <MenuItem icon="share">공유하기</MenuItem>
            <MenuItem icon="bookmark">북마크</MenuItem>
            <MenuItem icon="delete" destructive>
              삭제하기
            </MenuItem>
          </BottomSheet>
        </div>
      </Specimen>

      <Specimen label="SelectItem 을 넣어 선택 목록으로" className="flex-col">
        <div className="w-96">
          <BottomSheet label="정렬 기준">
            <div role="listbox" aria-label="정렬 기준">
              <SelectItem selected>최신순</SelectItem>
              <SelectItem>인기순</SelectItem>
              <SelectItem>거리순</SelectItem>
            </div>
          </BottomSheet>
        </div>
      </Specimen>
    </Stage>
  )
}

export const Examples: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
}

export const MatchesDesign: Story = {
  render: () => <Gallery />,
  parameters: { layout: 'fullscreen' },
  play: async ({ canvas }) => {
    const sheet = canvas.getByTestId('sheet')

    /* cornerRadius [16,16,0,0] / clip / fill background-surface */
    await expectStyle(sheet, {
      borderTopLeftRadius: '16px',
      borderTopRightRadius: '16px',
      borderBottomLeftRadius: '0px',
      overflow: 'hidden',
      backgroundColor: tokenRgb('color-background-surface'),
    })

    /* Handle Area padding [12,0] */
    const handleArea = sheet.children[0]
    await expectStyle(handleArea, {
      paddingTop: '12px',
      paddingLeft: '0px',
      justifyContent: 'center',
    })

    /* Handle 40×4, r2, fill border-default */
    await expectStyle(handleArea.firstElementChild!, {
      width: '40px',
      height: '4px',
      borderRadius: '2px',
      backgroundColor: tokenRgb('color-border-default'),
    })

    /* Content padding [4,20,20,20] */
    await expectStyle(sheet.children[1], {
      paddingTop: '4px',
      paddingLeft: '20px',
      paddingBottom: '20px',
    })

    await expect(sheet).toHaveAttribute('aria-modal', 'true')
    await expect(sheet).toHaveAccessibleName('게시글 메뉴')
  },
}
