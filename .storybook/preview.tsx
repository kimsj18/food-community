import type { Decorator, Preview } from '@storybook/nextjs-vite'

import '../src/app/globals.css'

// Pretendard 는 globals.css 의 @font-face 로 로드되므로 별도 폰트 주입이 필요 없다.
// layout.tsx 의 <html className="antialiased"> 만 스토리 캔버스에 재현해 준다.
const withAppShell: Decorator = (Story) => (
  <div className="antialiased text-text-default">
    <Story />
  </div>
)

const preview: Preview = {
  decorators: [withAppShell],
  parameters: {
    // App Router 전용 프로젝트다. 이 값이 없으면 nextjs-vite 가 pages 라우터 목을 만들고
    // next/navigation 의 useRouter() 가 스토리에서 터진다.
    nextjs: { appDirectory: true },

    options: {
      storySort: {
        // 파운데이션 → 컴포넌트 순. 컴포넌트 안은 액션 → 폼 → 표시 → 피드백 →
        // 컨테이너 → 네비게이션 순으로, 시안의 프레임 배치와 같게 맞췄다.
        order: [
          'Foundations',
          ['Design Tokens', 'Colors', 'Typography', 'Iconography'],
          'Screens',
          [
            'Main',
            'Detail',
            'Register',
            'PlacePicker',
            'PlaceSearch',
            'PlaceRegister',
            'Login',
            'MyPage',
          ],
          'App',
          'Components',
          [
            'Overview',
            'Button',
            'IconButton',
            'TextField',
            'TextArea',
            'Select',
            'Checkbox',
            'Radio',
            'Switch',
            'Chip',
            'Badge',
            'Spinner',
            'Skeleton',
            'Toast',
            'Menu',
            'Dropzone',
            'Card',
            'EmptyState',
            'Modal',
            'BottomSheet',
            'Navigation',
            'Screen-only',
          ],
        ],
      },
    },

    controls: {
      matchers: {
       color: /(background|color)$/i,
       date: /Date$/i,
      },
    },

    a11y: {
      // 'todo' - show a11y violations in the test UI only
      // 'error' - fail CI on a11y violations
      // 'off' - skip a11y checks entirely
      test: 'todo'
    }
  },
};

export default preview;