import {
  Badge,
  Box,
  Button,
  Image,
  SimpleGrid,
  Stack,
  Text,
} from '@mantine/core';
import { BookBookmark, Check } from '@phosphor-icons/react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';

import { RecordCard, RecordFacts } from '@/components/RecordCard';
import { Thumbnail } from '@/components/Thumbnail';
import smallImage from '@/fixtures/thumbnail-small.svg?url';

const meta = {
  title: 'Components/RecordCard',
  component: RecordCard,
  parameters: { layout: 'centered' },
} satisfies Meta<typeof RecordCard>;

export default meta;
type Story = StoryObj<typeof meta>;

function Stage({ children }: { readonly children: React.ReactNode }) {
  return (
    <Box w={680} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      {children}
    </Box>
  );
}

export const WithMedia: Story = {
  args: { title: 'Practice Meadow' },
  render: () => (
    <Stage>
      <RecordCard
        title="Practice Meadow"
        secondaryLine="West Practice Grounds · Meadow District"
        badges={<Badge variant="light">Synthetic region</Badge>}
        media={
          <Image
            src={smallImage}
            alt=""
            w={160}
            h={96}
            fit="contain"
            loading="lazy"
          />
        }
        footer="12 spawns"
        destination={{ href: '/synthetic/maps/practice-meadow' }}
      />
    </Stage>
  ),
};

export const QuietIdentity: Story = {
  args: { title: 'Copper Compass', layout: 'quietIdentity' },
  render: () => (
    <Stage>
      <RecordCard
        layout="quietIdentity"
        title="Copper Compass"
        leadLine="Sells for 35 coins"
        media={<Thumbnail src={smallImage} size={48} />}
        inlineLabels={[
          {
            id: 'tasks',
            icon: <BookBookmark size={16} />,
            label: 'Used in tasks',
            tone: 'brand',
          },
          {
            id: 'ready',
            icon: <Check size={16} />,
            label: 'Ready to use',
            tone: 'success',
          },
        ]}
        detailLine="Found in the practice meadow"
        destination={{ href: '#copper-compass' }}
      />
    </Stage>
  ),
};

export const MediaAside: Story = {
  args: { title: 'Practice Meadow' },
  render: () => (
    <Stage>
      <RecordCard
        layout="mediaAside"
        title="Practice Meadow"
        secondaryLine="West Practice Grounds · Meadow District"
        media={
          <Image
            src={smallImage}
            alt=""
            w={280}
            h={110}
            fit="contain"
            loading="lazy"
          />
        }
        footer={
          <Text size="sm" c="dimmed">
            <strong>12</strong> spawns
          </Text>
        }
      />
    </Stage>
  ),
};

export const LinkedCardWithFooterButton: Story = {
  args: { title: 'Practice Meadow' },
  render: () => (
    <Stage>
      <div data-testid="record-card-linked-footer-button">
        <RecordCard
          layout="mediaAside"
          title="Practice Meadow"
          secondaryLine="West Practice Grounds · Meadow District"
          footer={<Button size="xs">Locate</Button>}
          destination={{ href: '/synthetic/maps/practice-meadow' }}
        />
      </div>
    </Stage>
  ),
};

export const HeaderScopedCardWithFooterButton: Story = {
  args: { title: 'Practice Meadow', linkScope: 'header' },
  render: () => (
    <Stage>
      <div data-testid="record-card-header-scoped-footer-button">
        <RecordCard
          layout="mediaAside"
          title="Practice Meadow"
          secondaryLine="West Practice Grounds · Meadow District"
          footer={<Button size="xs">Locate</Button>}
          destination={{ href: '/synthetic/maps/practice-meadow' }}
          linkScope="header"
        />
      </div>
    </Stage>
  ),
};

export const CompactTwoColumnNarrow: Story = {
  args: { title: 'Blue Gloop', linkScope: 'header' },
  render: () => (
    <Box w={320} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      <div
        style={{
          display: 'grid',
          gap: 8,
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
        }}
      >
        <RecordCard
          layout="compactMediaAside"
          title="Blue Gloop"
          secondaryLine="Lv 12"
          media={<Box w={48} h={48} bg="var(--mapletip-color-border-subtle)" />}
          footer={<Text size="sm">6 spawns</Text>}
          destination={{ href: '/synthetic/monsters/blue-gloop' }}
        />
        <RecordCard
          layout="compactMediaAside"
          title="Red Gloop"
          secondaryLine="Lv 13"
          media={<Box w={48} h={48} bg="var(--mapletip-color-border-subtle)" />}
          footer={<Text size="sm">4 spawns · 3m respawn</Text>}
          destination={{ href: '/synthetic/monsters/red-gloop' }}
          linkScope="header"
        />
      </div>
    </Box>
  ),
};

export const CompactLinkedWithoutFooter: Story = {
  args: { title: 'Silver Tonic' },
  render: () => (
    <Box w={320} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      <RecordCard
        layout="compactMediaAside"
        title="Silver Tonic"
        secondaryLine="Restores 120 health"
        media={<Box w={48} h={48} bg="var(--mapletip-color-border-subtle)" />}
        destination={{ href: '/synthetic/items/silver-tonic' }}
      />
    </Box>
  ),
};

export const WithoutMedia: Story = {
  args: { title: 'Quiet Clearing' },
  render: () => (
    <Stage>
      <RecordCard
        title="Quiet Clearing"
        secondaryLine="Eastern Practice Grounds"
        footer="1 spawn"
      />
    </Stage>
  ),
};

export const UnlinkedCard: Story = {
  args: { title: 'Unlinked training map' },
  render: () => (
    <Stage>
      <Stack gap="sm">
        <RecordCard
          title="Unlinked training map"
          secondaryLine="A static card has no tab stop."
          media={<Text size="xs">No image</Text>}
        />
        <RecordCard
          title="Linked training map"
          destination={{ href: '/synthetic/maps/linked-training-map' }}
        />
      </Stack>
    </Stage>
  ),
};

export const IdentityGallery: Story = {
  args: { title: 'Copper Compass', layout: 'identity' },
  render: () => (
    <Box w={960} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
        <RecordCard
          layout="identity"
          title="Copper Compass"
          leadLine="A keepsake for travelers"
          media={<Box w={48} h={48} bg="var(--mapletip-color-border-strong)" />}
          destination={{ href: '#compass' }}
          facts={[
            { id: 'region', label: 'Found in', detail: 'Northern orchard' },
            { id: 'value', label: 'Value', values: ['250', '100'] },
          ]}
        />
        <RecordCard
          layout="identity"
          title="Still Stone"
          leadLine="A quiet keepsake"
        />
        <RecordCard
          layout="identity"
          title="Amber Lantern"
          facts={[{ id: 'sources', label: 'Sources', values: ['4'] }]}
        />
      </SimpleGrid>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole('listitem')).toHaveLength(3);
    await expect(
      canvas.getByRole('link', { name: 'Copper Compass' }),
    ).toBeVisible();
  },
};

export const IdentityLinkedFacts: Story = {
  args: { title: 'Copper Compass', layout: 'identity' },
  render: () => (
    <Box w={360} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      <RecordCard
        layout="identity"
        title="Copper Compass"
        leadLine="A keepsake for travelers"
        destination={{ href: '#compass' }}
        facts={[
          {
            id: 'source',
            label: 'Inspect source',
            detail: 'Northern orchard',
            destination: { href: '#source' },
          },
          { id: 'value', label: 'Value', values: ['250', '100'] },
        ]}
      />
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByRole('link', { name: 'Inspect source Northern orchard' }),
    ).toHaveAttribute('href', '#source');
    await expect(
      canvas.getByRole('link', { name: 'Copper Compass' }),
    ).toHaveAttribute('href', '#compass');
  },
};

export const SelectedFacts: Story = {
  args: { title: 'Copper Compass' },
  render: () => (
    <Stage>
      <RecordFacts
        facts={[
          {
            id: 'lesser',
            label: 'Lesser',
            detail: '80% success',
            values: ['+2 weapon attack'],
            selected: true,
          },
          {
            id: 'greater',
            label: 'Greater',
            detail: '80% success · can destroy item',
            values: ['+5 weapon attack'],
            destination: { href: '#greater' },
          },
        ]}
      />
    </Stage>
  ),
};
export const IdentityLongText: Story = {
  args: { title: 'Copper Compass', layout: 'identity' },
  render: () => (
    <Box w={320} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      <RecordCard
        layout="identity"
        title="A remarkably long name for a copper navigation compass"
        leadLine="A keepsake for travelers throughout the valley"
        facts={[
          {
            id: 'place',
            label: 'Found in',
            detail:
              'The northern orchard beyond the quiet meadow and the long western road',
            values: ['12'],
          },
        ]}
      />
    </Box>
  ),
};

export const PictureGallery: Story = {
  args: { title: 'Copper Compass', layout: 'picture' },
  render: () => (
    <Box w={960} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      <SimpleGrid cols={{ base: 1, sm: 3 }} spacing="sm">
        <RecordCard
          layout="picture"
          title="Copper Compass"
          media={<Thumbnail src={smallImage} size={96} alt="" />}
          destination={{ href: '#picture-compass' }}
        />
        <RecordCard
          layout="picture"
          title="Still Stone"
          media={<Thumbnail src="/missing-stone.png" size={96} alt="" />}
          leadLine="A quiet keepsake"
          secondaryLine="Found in the northern orchard"
        />
        <RecordCard
          layout="picture"
          title="A remarkably long name for an amber lantern carried through the valley"
          media={<Thumbnail src={smallImage} size={96} alt="" />}
          leadLine="A bright keepsake"
          secondaryLine="Found beyond the western road"
          destination={{ href: '#picture-lantern' }}
        />
      </SimpleGrid>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const link = canvas.getByRole('link', {
      name: 'A remarkably long name for an amber lantern carried through the valley',
    });
    await expect(link).toHaveAttribute('href', '#picture-lantern');
    await expect(canvas.getAllByRole('heading')).toHaveLength(3);
  },
};

export const ValueHeadline: Story = {
  args: { title: 'Meadow Draught', layout: 'compactMediaAside' },
  render: () => (
    <Box w={680} maw="100%" p="md" bg="var(--mapletip-color-canvas)">
      <SimpleGrid cols={{ base: 1, sm: 2 }} spacing="sm">
        <RecordCard
          layout="compactMediaAside"
          title="Meadow Draught"
          media={<Thumbnail src={smallImage} size={48} alt="" />}
          value={[
            { id: 'warm', text: '+300 vitality', tone: 'warm' },
            { id: 'cool', text: '+150 focus', tone: 'cool' },
          ]}
          secondaryLine="Lasts 5 minutes"
          destination={{ href: '#meadow-draught' }}
        />
        <RecordCard
          layout="compactMediaAside"
          title="Spiced Brew"
          media={<Thumbnail src={smallImage} size={48} alt="" />}
          value={[
            { id: 'accent', text: '+15 power', tone: 'accent' },
            { id: 'critical', text: '−5 balance', tone: 'critical' },
          ]}
          secondaryLine="Lasts 1 minute 30 seconds"
          destination={{ href: '#spiced-brew' }}
        />
        <RecordCard
          layout="picture"
          title="Amber Bench"
          media={<Thumbnail src={smallImage} size={80} alt="" />}
          value={[
            { id: 'warm', text: '+50 vitality', tone: 'warm' },
            { id: 'cool', text: '+50 focus', tone: 'cool' },
          ]}
          destination={{ href: '#amber-bench' }}
        />
      </SimpleGrid>
    </Box>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('+300 vitality')).toBeVisible();
    await expect(canvas.getByText('+150 focus')).toBeVisible();
    await expect(canvas.getByText('−5 balance')).toBeVisible();
    await expect(
      canvas.getByRole('link', { name: 'Meadow Draught' }),
    ).toHaveAttribute('href', '#meadow-draught');
  },
};
