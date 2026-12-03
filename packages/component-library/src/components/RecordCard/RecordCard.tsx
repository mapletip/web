import { Card, Group, Stack, Text, Title } from '@mantine/core';
import { CaretRight } from '@phosphor-icons/react';
import type { ReactElement, ReactNode } from 'react';

import classes from '@/components/RecordCard/RecordCard.module.css';
import { renderLink } from '@/components/RecordCard/RecordCardLink';
import { RecordFacts } from '@/components/RecordCard/RecordFacts';
import type {
  RecordCardProps,
  RecordCardValuePart,
} from '@/components/RecordCard/types';

function renderValueLine(
  parts: readonly RecordCardValuePart[] | undefined,
): ReactNode {
  if (parts === undefined || parts.length === 0) return null;
  return (
    <div className={classes['valueLine']}>
      {parts.map((part) => (
        <span
          key={part.id}
          className={classes[`valuePart${part.tone ?? 'accent'}`]}
        >
          {part.text}
        </span>
      ))}
    </div>
  );
}

/** A generic record card with optional media, footer and host-rendered link. */
export function RecordCard(props: RecordCardProps): ReactElement {
  const {
    title,
    layout = 'default',
    secondaryLine,
    secondaryLineClamp,
    leadLine,
    badges,
    media,
    footer,
    destination,
    renderLink: linkRenderer,
    linkScope = 'card',
  } = props;
  const facts = props.layout === 'quietIdentity' ? undefined : props.facts;
  const value =
    props.layout === 'identity' || props.layout === 'quietIdentity'
      ? undefined
      : props.value;
  const valueLine = renderValueLine(value);
  const quiet = props.layout === 'quietIdentity' ? props : undefined;
  const inlineLabels = quiet?.inlineLabels;
  const detailLine = quiet?.detailLine;
  const detailFirst = quiet?.detailFirst === true;
  if (layout === 'picture') {
    const titleControl =
      destination === undefined
        ? title
        : renderLink({
            destination,
            linkRenderer,
            className: classes['link'] ?? '',
            children: title,
          });
    return (
      <div className={classes['linkedCard']}>
        <Card
          className={`${classes['card']} ${classes['pictureCard']}`}
          padding={0}
          radius="md"
          withBorder
          data-record-card="true"
          data-record-card-layout="picture"
        >
          <Card.Section className={classes['pictureMedia']}>
            {media}
          </Card.Section>
          <div className={classes['pictureText']}>
            <Title order={3} className={classes['pictureTitle']}>
              {titleControl}
            </Title>
            {valueLine}
            {leadLine === undefined ? null : (
              <Text className={classes['pictureLead']}>{leadLine}</Text>
            )}
            {secondaryLine === undefined ? null : (
              <Text
                className={classes['pictureSecondary']}
                {...(secondaryLineClamp === undefined
                  ? {}
                  : { lineClamp: secondaryLineClamp })}
              >
                {secondaryLine}
              </Text>
            )}
            {badges === undefined ? null : (
              <div className={classes['badges']}>{badges}</div>
            )}
            {footer === undefined ? null : (
              <div className={classes['footer']}>{footer}</div>
            )}
          </div>
        </Card>
      </div>
    );
  }
  if (layout === 'identity' || layout === 'quietIdentity') {
    const titleControl =
      destination === undefined
        ? title
        : renderLink({
            destination,
            linkRenderer,
            className: classes['link'] ?? '',
            children: title,
          });
    const labelsContent =
      layout === 'quietIdentity' &&
      inlineLabels !== undefined &&
      inlineLabels.length > 0 ? (
        <ul className={classes['inlineLabels']}>
          {inlineLabels.map((item) => (
            <li key={item.id} className={classes[`inlineLabel${item.tone}`]}>
              <span aria-hidden="true" className={classes['inlineLabelIcon']}>
                {item.icon}
              </span>
              {item.label}
            </li>
          ))}
        </ul>
      ) : null;
    const detailContent =
      layout === 'quietIdentity' && detailLine !== undefined ? (
        <div className={classes['quietDetail']}>{detailLine}</div>
      ) : null;
    return (
      <div className={classes['linkedCard']}>
        <Card
          className={`${classes['card']} ${classes['identityCard']} ${layout === 'quietIdentity' ? classes['quietIdentity'] : ''} ${detailFirst ? classes['detailFirst'] : ''}`}
          padding={0}
          radius="md"
          withBorder
          data-record-card="true"
          data-record-card-layout={layout}
        >
          <Card.Section className={classes['identityHeader']}>
            {media === undefined ? null : (
              <div className={classes['identityMedia']}>{media}</div>
            )}
            <div className={classes['identityText']}>
              <Title order={3} className={classes['identityTitle']}>
                {titleControl}
              </Title>
              {leadLine === undefined ? null : (
                <Text className={classes['identityLead']}>{leadLine}</Text>
              )}
              {badges === undefined ? null : (
                <div className={classes['badges']}>{badges}</div>
              )}
            </div>
          </Card.Section>
          {detailFirst ? detailContent : labelsContent}
          {detailFirst ? labelsContent : detailContent}
          {facts === undefined ? null : (
            <RecordFacts facts={facts} linkRenderer={linkRenderer} />
          )}
        </Card>
      </div>
    );
  }
  const mediaAside = layout === 'mediaAside' || layout === 'compactMediaAside';
  const compactMediaAside = layout === 'compactMediaAside';
  const hasMedia = media !== undefined;
  const hasFooter = footer !== undefined;
  const headerScopedLink = destination !== undefined && linkScope === 'header';
  const layoutClass = compactMediaAside
    ? classes['compactMediaAside']
    : classes['mediaAside'];
  let cardPadding: 'xs' | 'sm' | 'md' = 'md';
  if (mediaAside) {
    cardPadding = compactMediaAside ? 'xs' : 'sm';
  }
  const layoutProps = {
    className: mediaAside ? layoutClass : undefined,
    'data-record-card-has-media': mediaAside ? String(hasMedia) : undefined,
    'data-record-card-has-footer': mediaAside
      ? String(compactMediaAside ? hasFooter : hasFooter && !headerScopedLink)
      : undefined,
    'data-record-card-layout': mediaAside ? layout : undefined,
  };
  const main = (
    <Group className={classes['main']} align="flex-start" wrap="nowrap">
      <Stack className={classes['text']} gap="xs">
        <Group align="center" gap="xs" wrap="wrap">
          <Title order={3} className={classes['title']}>
            {destination === undefined
              ? title
              : renderLink({
                  destination,
                  linkRenderer,
                  className: classes['link'] ?? '',
                  children: title,
                })}
          </Title>
          {badges === undefined ? null : (
            <div className={classes['badges']}>{badges}</div>
          )}
        </Group>
        {valueLine}
        {secondaryLine === undefined ? null : (
          <Text
            className={classes['secondary']}
            size="sm"
            c="dimmed"
            {...(secondaryLineClamp === undefined
              ? {}
              : { lineClamp: secondaryLineClamp })}
          >
            {secondaryLine}
          </Text>
        )}
      </Stack>
      {!mediaAside && media !== undefined ? (
        <div className={classes['media']}>{media}</div>
      ) : null}
    </Group>
  );
  const asideMedia =
    mediaAside && media !== undefined ? (
      <div className={classes['media']}>{media}</div>
    ) : null;
  const headerContent = (
    <>
      {main}
      {asideMedia}
    </>
  );
  const cardFooter =
    footer === undefined ? null : (
      <div className={classes['footer']}>{footer}</div>
    );
  const chevron =
    destination === undefined || !compactMediaAside ? null : (
      <CaretRight className={classes['chevron']} aria-hidden="true" size={16} />
    );

  let cardContent: ReactNode;
  if (compactMediaAside) {
    cardContent = (
      <>
        <div
          className={[
            classes['compactIdentity'],
            headerScopedLink && classes['headerLinkRegion'],
          ]
            .filter(Boolean)
            .join(' ')}
          data-record-card-layout={headerScopedLink ? layout : undefined}
        >
          {headerContent}
          {chevron}
        </div>
        {cardFooter}
      </>
    );
  } else if (headerScopedLink) {
    cardContent = (
      <>
        <div
          {...layoutProps}
          className={[classes['headerLinkRegion'], layoutProps.className]
            .filter(Boolean)
            .join(' ')}
        >
          {headerContent}
          {chevron}
        </div>
        {cardFooter}
      </>
    );
  } else {
    cardContent = (
      <>
        {headerContent}
        {cardFooter}
        {chevron}
      </>
    );
  }

  const body = (
    <Card
      {...(!headerScopedLink || compactMediaAside ? layoutProps : {})}
      className={[
        classes['card'],
        (!headerScopedLink || compactMediaAside) && layoutProps.className,
      ]
        .filter(Boolean)
        .join(' ')}
      padding={compactMediaAside ? 0 : cardPadding}
      radius="md"
      withBorder
      data-record-card="true"
    >
      {cardContent}
    </Card>
  );

  return destination === undefined ? (
    body
  ) : (
    <div
      className={classes['linkedCard']}
      data-record-card-link-scope={headerScopedLink ? 'header' : undefined}
    >
      {body}
    </div>
  );
}
