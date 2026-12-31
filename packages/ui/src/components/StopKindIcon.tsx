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

const ICONS: Record<StopKind, TablerIcon> = {
  flight: IconPlane,
  train: IconTrain,
  bus: IconBus,
  car: IconCar,
  walk: IconWalk,
  ferry: IconShip,
  food: IconToolsKitchen2,
  cafe: IconCoffee,
  sight: IconCamera,
  shopping: IconShoppingBag,
  hotel: IconBed,
  activity: IconTicket,
};

export function StopKindIcon({ kind, size = 20 }: { kind: StopKind | undefined; size?: number }) {
  const Icon = kind ? ICONS[kind] : IconMapPin;
  return <Icon size={size} stroke={1.75} aria-hidden />;
}
