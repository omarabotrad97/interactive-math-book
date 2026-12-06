import { AppLayout, type AppLayoutProps } from './AppLayout';

export type AppShellProps = AppLayoutProps;

export function AppShell(props: AppShellProps) {
  return <AppLayout {...props} />;
}
