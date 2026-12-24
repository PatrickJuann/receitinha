import { Tabs } from 'expo-router'
import { Abas } from '../../ui/abas'

export default function Layout() {
  return <Tabs screenOptions={{ headerShown: false }} tabBar={p => <Abas atual={p.state.routes[p.state.index].name} />}><Tabs.Screen name="index" /><Tabs.Screen name="familia" /></Tabs>
}
