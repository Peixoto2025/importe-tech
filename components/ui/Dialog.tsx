'use client'
import * as Dialog from '@radix-ui/react-dialog';

export function AppDialog({open,onOpenChange,title,children,footer}:{open:boolean;onOpenChange:(v:boolean)=>void;title:string;children:any;footer?:any}){
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[95vw] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-xl bg-white p-4 shadow-xl">
          <Dialog.Title className="text-lg font-semibold">{title}</Dialog.Title>
          <div className="mt-3">{children}</div>
          {footer && <div className="mt-4 flex justify-end gap-2">{footer}</div>}
          <Dialog.Close className="absolute right-3 top-3 text-slate-400 hover:text-slate-600">✕</Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}