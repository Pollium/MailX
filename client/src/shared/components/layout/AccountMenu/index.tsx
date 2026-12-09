import Face from '@/shared/components/ui/Face';
import Keys from '@/shared/components/ui/Keys';
import Tick from '@/shared/components/ui/Tick';
import { useAccountSwitch } from '@/modules/auth/hooks/useAccountSwitch';
import { useAuthActions } from '@/modules/auth/hooks/useAuthActions';
import { useAccountDialog } from '@/modules/auth/store/accountDialog';
import { useAuthStore } from '@/modules/auth/store/auth';
import { useAccountUnread } from '@/modules/auth/store/unread';
import { localPart } from '@/shared/utils/account';
import { MENU_HEADER, MENU_ITEM, MENU_POPOVER } from '@/shared/utils/menu';
import { DropdownItem, DropdownMenu, DropdownPopover, DropdownRoot, DropdownSection, DropdownTrigger, Header } from '@heroui/react';
import { ChevronDown, LogOut, UserPlus } from 'lucide-react';
import { Key } from 'react';

const SWITCH = 'switch:';

const AccountMenu = () => {
    const user = useAuthStore((state) => state.user);
    const accounts = useAuthStore((state) => state.accounts);
    const activeSlot = useAuthStore((state) => state.activeSlot);
    const maxAccounts = useAuthStore((state) => state.maxAccounts);
    const unread = useAccountUnread((state) => state.bySlot);
    const openAdd = useAccountDialog((state) => state.openAdd);
    const switchTo = useAccountSwitch();
    const { logout, logoutAll } = useAuthActions();

    if(user === null) return null;

    const isSeveral = accounts.length > 1;
    const isFull = accounts.length >= maxAccounts;

    const onAction = (key: Key) => {
        const id = String(key);
        if(id.startsWith(SWITCH)) return switchTo(Number(id.slice(SWITCH.length)));
        if(id === 'add') return openAdd();
        if(id === 'logout') return void logout();
        if(id === 'logout-all') void logoutAll();
    };

    return (
        <DropdownRoot>
            <DropdownTrigger aria-label='Cuentas' className='flex h-8 min-w-0 flex-1 items-center gap-2 rounded-md px-1.5 text-start transition-colors hover:bg-hover'>
                <Face name={localPart(user.email)} />
                <span className='truncate text-body font-medium'>{user.email}</span>
                <ChevronDown className='size-3 shrink-0 text-muted' aria-hidden='true' />
            </DropdownTrigger>
            <DropdownPopover placement='bottom start' className={`${MENU_POPOVER} w-72`}>
                <DropdownMenu aria-label='Cuentas' onAction={onAction}>
                    <DropdownSection>
                        <Header className={MENU_HEADER}>
                            Cuentas
                            {isSeveral ? <Keys keys={['Alt', '↑↓']} /> : null}
                        </Header>
                        {accounts.map((account) => (
                            <DropdownItem key={account.slot} id={`${SWITCH}${account.slot}`} textValue={account.email} className={MENU_ITEM}>
                                <Face name={localPart(account.email)} size={18} />
                                <span className='truncate'>{account.email}</span>
                                {account.expired ? <span className='ms-auto shrink-0 text-meta text-warning'>Volver a entrar</span> : null}
                                {!account.expired && account.slot !== activeSlot && unread[account.slot] ? <span className='ms-auto text-meta tabular-nums text-muted'>{unread[account.slot]}</span> : null}
                                {account.slot === activeSlot ? <Tick isOn /> : null}
                            </DropdownItem>
                        ))}
                        <DropdownItem id='add' textValue='Añadir otra cuenta' isDisabled={isFull} className={MENU_ITEM}>
                            <UserPlus className='size-4 text-muted' aria-hidden='true' />
                            {isFull ? `Máximo ${maxAccounts} cuentas` : 'Añadir otra cuenta'}
                        </DropdownItem>
                    </DropdownSection>
                    <DropdownSection className='mt-1 border-t border-line pt-1'>
                        <DropdownItem id='logout' textValue='Cerrar sesión' className={MENU_ITEM}>
                            <LogOut className='size-4 text-muted' aria-hidden='true' />
                            {isSeveral ? 'Cerrar sesión en esta cuenta' : 'Cerrar sesión'}
                        </DropdownItem>
                        {isSeveral ? (
                            <DropdownItem id='logout-all' textValue='Cerrar sesión en todas' variant='danger' className={MENU_ITEM}>
                                <LogOut className='size-4' aria-hidden='true' />
                                Cerrar sesión en todas
                            </DropdownItem>
                        ) : null}
                    </DropdownSection>
                </DropdownMenu>
            </DropdownPopover>
        </DropdownRoot>
    );
};

export default AccountMenu;
