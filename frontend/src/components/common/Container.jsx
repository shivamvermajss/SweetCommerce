export function Container({
  children,
  as: Component = 'div',
  className = '',
  ...rest
}) {
  return (
    <Component
      className={`mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`.trim()}
      {...rest}
    >
      {children}
    </Component>
  );
}

export default Container;
