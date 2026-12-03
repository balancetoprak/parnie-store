import { StoreShell } from '@/components/store-shell';
import CartClient from './CartClient';
export const dynamic='force-dynamic';
export default function CartPage(){return <StoreShell><CartClient/></StoreShell>}
