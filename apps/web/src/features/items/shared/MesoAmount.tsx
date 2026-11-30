import { Group, Text } from '@mantine/core';
import { Coins } from '@phosphor-icons/react';

import { numberFormat } from '../browse/number-format';

/** A sell price with the same decorative coin glyph on cards and detail pages. */
export function MesoAmount({ amount }: { readonly amount: number }) {
  return (
    <Group component="span" gap={4} wrap="nowrap" display="inline-flex">
      <Coins size="1em" weight="regular" aria-hidden="true" />
      <Text component="span" inherit>
        {numberFormat.format(amount)} {amount === 1 ? 'meso' : 'mesos'}
      </Text>
    </Group>
  );
}
