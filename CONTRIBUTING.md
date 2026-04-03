# Contributing Guide

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Create a feature branch: `git checkout -b feature/your-feature`

## Code Style

- Follow TypeScript best practices
- Use ESLint and Prettier for code formatting
- Write meaningful component and function names
- Add JSDoc comments for public APIs
- Keep components small and focused

## Commit Messages

Format: `type(scope): description`

Examples:
- `feat(workout): add workout history screen`
- `fix(home): correct stats calculation`
- `docs: update README`
- `refactor(services): improve API error handling`

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Formatting
- `refactor`: Code refactoring
- `test`: Adding/updating tests
- `chore`: Build, dependencies

## Pull Request Process

1. Create descriptive title and description
2. Link related issues
3. Ensure all tests pass
4. Request review from team lead
5. Address feedback and re-request review

## Development Workflow

1. **Feature Development**
   ```bash
   git checkout -b feature/task-name
   ```

2. **Testing**
   ```bash
   npm test
   npm run type-check
   npm run lint
   ```

3. **Commit & Push**
   ```bash
   git add .
   git commit -m "feat: add new feature"
   git push origin feature/task-name
   ```

4. **Create Pull Request**
   - Describe changes
   - Link issues
   - Request reviewers

## Architecture Guidelines

- **Components**: UI elements, keep them simple and reusable
- **Screens**: Full app screens composed of components
- **Services**: API calls and business logic
- **Models**: Data structures with related methods
- **Utils**: Pure functions for common tasks
- **Context**: Global state management

## Testing Standards

- Aim for >80% code coverage
- Test components with React Testing Library
- Mock external dependencies
- Write descriptive test names
- Keep tests focused and isolated

## Performance Tips

When adding features:
- Profile with React Native DevTools
- Avoid unnecessary re-renders
- Use React.memo() for expensive components
- Optimize FlatList rendering
- Use lazy loading for navigation

---

For questions, open an issue or contact the team!
