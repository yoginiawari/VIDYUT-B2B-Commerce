/**
 * SalesModule — Sales module container with tab navigation.
 * VIDYUT B2B Commerce Platform.
 */
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SalesLeads from './SalesLeads';
import SalesReports from './SalesReports';

const SalesModule = () => (
  <div className="space-y-4">
    <div>
      <h1 className="text-xl font-semibold">Sales</h1>
      <p className="text-sm text-muted-foreground">Lead management, call tracking, and analytics</p>
    </div>
    <Tabs defaultValue="leads">
      <TabsList>
        <TabsTrigger value="leads">Lead Pipeline</TabsTrigger>
        <TabsTrigger value="reports">Reports</TabsTrigger>
      </TabsList>
      <TabsContent value="leads" className="mt-4"><SalesLeads /></TabsContent>
      <TabsContent value="reports" className="mt-4"><SalesReports /></TabsContent>
    </Tabs>
  </div>
);

export default SalesModule;
