import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import ProfilePage from '@/modules/auth/profile/pages/ProfilePage';
import { ApiFailure, mockApi, type ApiRequest, type ApiRoutes } from '@/test/apiMock';
import { renderPage } from '@/test/renderPage';

const PROFILE = {
  birth: '1994-03-18',
  city: 'Vigo',
  countryCode: 'ES',
  email: 'noa@example.com',
  firstName: 'Noa',
  gender: 'FEMALE',
  lastName: 'Castro',
};

function openPage(routes: ApiRoutes = {}) {
  const server = mockApi({
    'GET /auth/profile': PROFILE,
    'PUT /auth/profile': ({ body }: ApiRequest) => ({ ...PROFILE, ...(body as object) }),
    ...routes,
  });
  const page = renderPage(<ProfilePage />, { path: '/home/profile', url: '/home/profile' });

  return { ...page, ...server };
}

const cityInput = () => screen.getByRole('textbox', { name: /City/ });

describe('ProfilePage', () => {
  it('shows an error when the profile cannot be loaded', async () => {
    openPage({ 'GET /auth/profile': new ApiFailure(500) });

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load your profile.');
  });

  it('shows the profile and saves a change', async () => {
    const { sentTo, user } = openPage();
    expect(await screen.findByText('noa@example.com')).toBeInTheDocument();
    expect(screen.getByText('Spain')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Edit profile' }));
    await user.clear(cityInput());
    await user.type(cityInput(), 'Ferrol');
    await user.click(screen.getByRole('button', { name: 'Save changes' }));

    await waitFor(() => expect(sentTo('PUT /auth/profile')).toHaveLength(1));
    expect(sentTo('PUT /auth/profile')[0]).toMatchObject({ city: 'Ferrol', firstName: 'Noa' });
    expect(await screen.findByText('Ferrol')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Edit profile' })).toBeInTheDocument();
  });

  it('discards the changes when cancelling', async () => {
    const { sentTo, user } = openPage();
    await user.click(await screen.findByRole('button', { name: 'Edit profile' }));
    await user.clear(cityInput());
    await user.type(cityInput(), 'Ferrol');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByText('Vigo')).toBeInTheDocument();
    expect(sentTo('PUT /auth/profile')).toHaveLength(0);
  });
});
