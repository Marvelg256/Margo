import {notFound} from 'next/navigation';
import Workspace from '../workspace';
import AdminWorkspace from '../admin-workspace';
export default async function Page({params}:{params:Promise<{entry:string}>}) {
  const {entry}=await params; if(entry==='admin') return <AdminWorkspace/>;
  if(entry!=='lecturer'&&entry!=='student') notFound();
  return <Workspace entry={entry}/>;
}
