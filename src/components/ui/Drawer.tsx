import * as React from 'react';
import { Drawer as DrawerPrimitive } from 'vaul';
import { cn } from '@/lib/utils';

export type DrawerDirection = 'bottom' | 'left' | 'right';

const DrawerDirectionContext = React.createContext<DrawerDirection>('bottom');

const DRAWER_DIRECTION_CLASSES: Record<DrawerDirection, string> = {
  bottom:
    'inset-x-0 bottom-0 mt-24 max-h-[86dvh] rounded-t-xl border-t pb-[env(safe-area-inset-bottom)]',
  left: 'inset-y-0 left-0 h-full w-72 max-w-[84vw] border-r bg-rail text-rail-foreground border-rail-border',
  right:
    'inset-y-0 right-0 h-full w-full max-w-[440px] border-l border-border-strong bg-surface text-foreground',
};

export function getDrawerContentClassName(direction: DrawerDirection = 'bottom'): string {
  return cn(
    'fixed z-50 flex flex-col border-border-strong bg-surface text-foreground shadow-lg outline-none motion-reduce:!animate-none motion-reduce:!transition-none',
    DRAWER_DIRECTION_CLASSES[direction],
  );
}

export type DrawerProps = React.ComponentProps<typeof DrawerPrimitive.Root> & {
  direction?: DrawerDirection;
};

export function Drawer({
  shouldScaleBackground = false,
  direction = 'bottom',
  ...props
}: DrawerProps) {
  return (
    <DrawerDirectionContext.Provider value={direction}>
      <DrawerPrimitive.Root
        shouldScaleBackground={shouldScaleBackground}
        direction={direction}
        {...props}
      />
    </DrawerDirectionContext.Provider>
  );
}

export const DrawerTrigger = DrawerPrimitive.Trigger;
export const DrawerPortal = DrawerPrimitive.Portal;
export const DrawerClose = DrawerPrimitive.Close;

export const DrawerOverlay = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Overlay
    ref={ref}
    className={cn(
      'fixed inset-0 z-50 bg-background/80 backdrop-blur-sm motion-reduce:!animate-none motion-reduce:!transition-none',
      className,
    )}
    {...props}
  />
));
DrawerOverlay.displayName = DrawerPrimitive.Overlay.displayName;

export interface DrawerContentProps
  extends React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Content> {
  direction?: DrawerDirection;
  overlayClassName?: string;
}

export const DrawerContent = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Content>,
  DrawerContentProps
>(({ className, overlayClassName, children, direction, ...props }, ref) => {
  const contextDirection = React.useContext(DrawerDirectionContext);
  const resolvedDirection = direction ?? contextDirection;

  return (
    <DrawerPortal>
      <DrawerOverlay className={overlayClassName} />
      <DrawerPrimitive.Content
        ref={ref}
        className={cn(getDrawerContentClassName(resolvedDirection), className)}
        {...props}
      >
        {resolvedDirection === 'bottom' ? (
          <div
            aria-hidden="true"
            className="mx-auto my-2.5 h-1.5 w-11 shrink-0 rounded-full bg-border-strong/80"
          />
        ) : null}
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
});
DrawerContent.displayName = 'DrawerContent';

export function DrawerHeader({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('flex flex-col gap-1 border-b border-border px-4 pb-3 pt-1', className)}
      {...props}
    />
  );
}

export const DrawerTitle = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Title
    ref={ref}
    className={cn('text-base font-semibold tracking-tight text-foreground', className)}
    {...props}
  />
));
DrawerTitle.displayName = DrawerPrimitive.Title.displayName;

export const DrawerDescription = React.forwardRef<
  React.ElementRef<typeof DrawerPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DrawerPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DrawerPrimitive.Description
    ref={ref}
    className={cn('text-xs leading-relaxed text-muted-foreground', className)}
    {...props}
  />
));
DrawerDescription.displayName = DrawerPrimitive.Description.displayName;
