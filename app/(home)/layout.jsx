import Shell from '@/components/Shell';

export default function Layout({ children }) {
  return <Shell bodyClass="is-loading is-inner is-figma page-home" home>{children}</Shell>;
}
