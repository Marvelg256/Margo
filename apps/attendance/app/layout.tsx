import './style.css';
import './design-system.css';
export const metadata={title:'MARGO · Attendance',description:'Synthetic attendance development workspace'};
export default function Layout({children}:{children:React.ReactNode}) {
  return <html lang="en"><body>{children}</body></html>;
}
