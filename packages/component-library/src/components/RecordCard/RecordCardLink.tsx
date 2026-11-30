import type { ReactNode } from 'react';

import type {
  RecordCardDestination,
  RecordCardLinkRenderer,
  RecordCardLinkRenderProps,
} from '@/components/RecordCard/types';

interface RenderLinkOptions {
  readonly destination: RecordCardDestination;
  readonly linkRenderer: RecordCardLinkRenderer | undefined;
  readonly className: string;
  readonly children: ReactNode;
}

export function renderLink({
  destination,
  linkRenderer,
  className,
  children,
}: RenderLinkOptions): ReactNode {
  const props: RecordCardLinkRenderProps = {
    href: destination.href,
    className,
    children,
  };

  return linkRenderer ? (
    linkRenderer(destination, props)
  ) : (
    <a {...props}>{props.children}</a>
  );
}
