import {
  IconBed,
  IconBus,
  IconCamera,
  IconCar,
  IconCoffee,
  IconMapPin,
  IconPlane,
  IconShip,
  IconShoppingBag,
  IconTicket,
  IconToolsKitchen2,
  IconTrain,
  IconWalk,
} from '@tabler/icons-react';
import type { StopKind } from '@travinfo/core';
import type { ComponentType } from 'react';

type TablerIcon = ComponentType<{ size?: number; stroke?: number; 'aria-hidden'?: boolean }>;

const KINDS: Record<StopKind, { readonly label: string; readonly Icon: TablerIcon }> = {
  flight: { label: '航班', Icon: IconPlane },
  train: { label: '鐵道', Icon: IconTrain },
  bus: { label: '巴士', Icon: IconBus },
  car: { label: '自駕', Icon: IconCar },
  walk: { label: '步行', Icon: IconWalk },
  ferry: { label: '渡輪', Icon: IconShip },
  food: { label: '美食', Icon: IconToolsKitchen2 },
  cafe: { label: '咖啡', Icon: IconCoffee },
  sight: { label: '景點', Icon: IconCamera },
  shopping: { label: '購物', Icon: IconShoppingBag },
  hotel: { label: '住宿', Icon: IconBed },
  activity: { label: '活動', Icon: IconTicket },
};

export function stopKindLabel(kind: StopKind | undefined): string | undefined {
  return kind ? KINDS[kind].label : undefined;
}

export function StopKindIcon({ kind, size = 20 }: { kind: StopKind | undefined; size?: number }) {
  const Icon = kind ? KINDS[kind].Icon : IconMapPin;
  return <Icon size={size} stroke={1.75} aria-hidden />;
}
