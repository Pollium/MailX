import Providers from '@/app/providers';
import { router } from '@/app/router';
import { RouterProvider } from 'react-router-dom';

const App = () => (
    <Providers>
        <RouterProvider router={router} />
    </Providers>
);

export default App;
